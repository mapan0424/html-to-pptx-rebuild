#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const compact = args.includes("--compact");
const failOnRisk = args.includes("--fail-on-risk");
const rootArg = args.find((arg) => !arg.startsWith("--"));

if (!rootArg) {
  console.error("Usage: node inspect-html-slide.mjs <html-slide-folder> [--compact] [--fail-on-risk]");
  process.exit(2);
}

const root = path.resolve(rootArg);
const supported = new Set([".html", ".htm", ".css", ".svg", ".png", ".jpg", ".jpeg", ".webp"]);
const skippedDirs = new Set([".git", "node_modules"]);

async function walk(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const filePath = path.join(dir, entry.name);
    if (entry.isDirectory() && !skippedDirs.has(entry.name)) out.push(...await walk(filePath));
    else if (entry.isFile() && supported.has(path.extname(entry.name).toLowerCase())) out.push(filePath);
  }
  return out;
}

function pngSize(buffer) {
  if (buffer.length >= 24 && buffer.toString("ascii", 1, 4) === "PNG") {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  return null;
}

function jpegSize(buffer) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) break;
    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      return { width: buffer.readUInt16BE(offset + 7), height: buffer.readUInt16BE(offset + 5) };
    }
    offset += 2 + length;
  }
  return null;
}

function webpSize(buffer) {
  if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") return null;
  if (buffer.toString("ascii", 12, 16) === "VP8X" && buffer.length >= 30) {
    return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
  }
  return null;
}

function imageSize(ext, buffer) {
  if (ext === ".png") return pngSize(buffer);
  if (ext === ".jpg" || ext === ".jpeg") return jpegSize(buffer);
  if (ext === ".webp") return webpSize(buffer);
  return null;
}

function detectCanvas(text) {
  const pairs = [];
  const pattern = /(?:width\s*:\s*(\d+(?:\.\d+)?)px[\s\S]{0,120}?height\s*:\s*(\d+(?:\.\d+)?)px)|(?:height\s*:\s*(\d+(?:\.\d+)?)px[\s\S]{0,120}?width\s*:\s*(\d+(?:\.\d+)?)px)/gi;
  for (const match of text.matchAll(pattern)) {
    const width = Number(match[1] ?? match[4]);
    const height = Number(match[2] ?? match[3]);
    if (width > 500 && height > 300) pairs.push({ width, height });
  }
  return pairs.slice(0, 10);
}

function rawReferences(text, kind) {
  if (kind === "html") {
    return Array.from(text.matchAll(/(?:src|href)=["']([^"']+)["']/gi), (match) => match[1]);
  }
  return Array.from(text.matchAll(/url\(["']?([^"')]+)["']?\)/gi), (match) => match[1]);
}

function classifyReference(reference, sourceFile) {
  const clean = reference.split("#")[0].split("?")[0];
  if (!clean || reference.startsWith("#") || /^(data:|mailto:|javascript:)/i.test(reference)) return null;
  if (/^https?:\/\//i.test(reference)) return { type: "external", value: reference, sourceFile };
  const absolute = path.resolve(path.dirname(sourceFile), clean);
  return { type: "local", value: reference, absolute, sourceFile };
}

let stat;
try {
  stat = await fs.stat(root);
} catch {
  console.error(`Folder not found: ${root}`);
  process.exit(2);
}
if (!stat.isDirectory()) {
  console.error(`Not a folder: ${root}`);
  process.exit(2);
}

const files = await walk(root);
const summary = {
  root,
  mainHtml: null,
  html: [],
  css: [],
  svgFiles: [],
  images: [],
  inlineSvgCount: 0,
  inlineSvgPathCount: 0,
  inlineSvgMarkerCount: 0,
  inlineSvgDashCount: 0,
  referencedAssets: [],
  externalAssets: [],
  missingLocalAssets: [],
  canvasCandidates: [],
  counts: {},
  risks: [],
};

const references = [];
for (const file of files) {
  const relative = path.relative(root, file);
  const ext = path.extname(file).toLowerCase();
  if (ext === ".html" || ext === ".htm") {
    const text = await fs.readFile(file, "utf8");
    summary.html.push(relative);
    summary.inlineSvgCount += (text.match(/<svg\b/gi) || []).length;
    summary.inlineSvgPathCount += (text.match(/<path\b/gi) || []).length;
    summary.inlineSvgMarkerCount += (text.match(/<marker\b/gi) || []).length;
    summary.inlineSvgDashCount += (text.match(/stroke-dasharray/gi) || []).length;
    summary.canvasCandidates.push(...detectCanvas(text).map((candidate) => ({ ...candidate, file: relative })));
    references.push(...rawReferences(text, "html").map((reference) => classifyReference(reference, file)).filter(Boolean));
  } else if (ext === ".css") {
    const text = await fs.readFile(file, "utf8");
    summary.css.push(relative);
    summary.canvasCandidates.push(...detectCanvas(text).map((candidate) => ({ ...candidate, file: relative })));
    references.push(...rawReferences(text, "css").map((reference) => classifyReference(reference, file)).filter(Boolean));
  } else if (ext === ".svg") {
    summary.svgFiles.push(relative);
  } else {
    const buffer = await fs.readFile(file);
    summary.images.push({ file: relative, ...imageSize(ext, buffer) });
  }
}

summary.mainHtml = summary.html.find((file) => path.basename(file).toLowerCase() === "index.html") ?? summary.html[0] ?? null;
for (const reference of references) {
  if (reference.type === "external") summary.externalAssets.push(reference.value);
  else {
    summary.referencedAssets.push(reference.value);
    try {
      await fs.access(reference.absolute);
    } catch {
      summary.missingLocalAssets.push(reference.value);
    }
  }
}

for (const key of ["referencedAssets", "externalAssets", "missingLocalAssets"]) {
  summary[key] = [...new Set(summary[key])].sort();
}
summary.counts = {
  html: summary.html.length,
  css: summary.css.length,
  svgFiles: summary.svgFiles.length,
  images: summary.images.length,
  localReferences: summary.referencedAssets.length,
  externalReferences: summary.externalAssets.length,
};
if (!summary.mainHtml) summary.risks.push({ severity: "error", code: "missing-html", message: "No HTML entry file found." });
if (!summary.canvasCandidates.length) summary.risks.push({ severity: "warning", code: "unknown-canvas", message: "No fixed pixel canvas was detected." });
if (summary.missingLocalAssets.length) summary.risks.push({ severity: "error", code: "missing-assets", message: `${summary.missingLocalAssets.length} referenced local asset(s) are missing.` });
if (summary.externalAssets.length) summary.risks.push({ severity: "warning", code: "external-assets", message: `${summary.externalAssets.length} external asset(s) may make rendering non-deterministic.` });

console.log(JSON.stringify(summary, null, compact ? 0 : 2));
if (failOnRisk && summary.risks.some((risk) => risk.severity === "error")) process.exitCode = 1;
