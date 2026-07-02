import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skillDir = path.join(root, "skills/html-to-pptx-rebuild");

test("skill metadata and references are portable", async () => {
  const skill = await fs.readFile(path.join(skillDir, "SKILL.md"), "utf8");
  const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/);
  assert.ok(frontmatter, "SKILL.md requires YAML frontmatter");
  assert.match(frontmatter[1], /^name: html-to-pptx-rebuild$/m);
  assert.match(frontmatter[1], /^description: .+/m);
  assert.doesNotMatch(skill, /\/Users\//);
  assert.doesNotMatch(skill, /plugins\/cache\/.*\/\d+\.\d+\.\d+/);
  assert.match(skill, /references\/rebuild-workflow\.md/);
  await fs.access(path.join(skillDir, "references/rebuild-workflow.md"));
  await fs.access(path.join(skillDir, "scripts/inspect-html-slide.mjs"));
});

test("openai interface metadata invokes the skill explicitly", async () => {
  const metadata = await fs.readFile(path.join(skillDir, "agents/openai.yaml"), "utf8");
  assert.match(metadata, /display_name: "HTML to PPTX Rebuild"/);
  assert.match(metadata, /short_description: ".{25,64}"/);
  assert.match(metadata, /default_prompt: ".*\$html-to-pptx-rebuild.*"/);
});
