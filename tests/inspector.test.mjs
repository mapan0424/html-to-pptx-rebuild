import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = path.join(root, "skills/html-to-pptx-rebuild/scripts/inspect-html-slide.mjs");
const fixture = path.join(root, "tests/fixtures/basic-slide");

function run(args) {
  return spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
}

test("inspects a fixed HTML slide deterministically", () => {
  const result = run([fixture, "--compact", "--fail-on-risk"]);
  assert.equal(result.status, 0, result.stderr);
  const summary = JSON.parse(result.stdout);
  assert.equal(summary.mainHtml, "index.html");
  assert.deepEqual(summary.canvasCandidates[0], { width: 1600, height: 900, file: "styles.css" });
  assert.equal(summary.inlineSvgCount, 1);
  assert.equal(summary.inlineSvgMarkerCount, 1);
  assert.equal(summary.inlineSvgDashCount, 1);
  assert.deepEqual(summary.missingLocalAssets, []);
  assert.deepEqual(summary.svgFiles, ["assets/background.svg", "assets/icon.svg"]);
  assert.equal(summary.counts.externalReferences, 1);
  assert.ok(summary.risks.some((risk) => risk.code === "external-assets"));
});

test("reports missing local assets and fails in strict mode", async () => {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), "html-slide-inspector-"));
  await fs.writeFile(path.join(folder, "index.html"), '<main style="width:1600px;height:900px"><img src="missing.png"></main>');
  const result = run([folder, "--compact", "--fail-on-risk"]);
  assert.equal(result.status, 1);
  const summary = JSON.parse(result.stdout);
  assert.deepEqual(summary.missingLocalAssets, ["missing.png"]);
  assert.ok(summary.risks.some((risk) => risk.code === "missing-assets"));
});

test("returns usage error when the folder is omitted", () => {
  const result = run([]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage:/);
});
