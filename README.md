# HTML to PPTX Rebuild

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-18%2B-339933.svg)](https://nodejs.org/)

**Rebuild fixed-layout HTML slides as high-fidelity, editable PowerPoint files.**

This repository packages a Codex Skill and a zero-dependency HTML-slide inspector. It teaches an agent to treat HTML as a fixed presentation canvas, preserve exact geometry, rebuild readable content as PowerPoint objects, keep SVG artwork sharp, convert simple arrows to native connectors, and verify the exported PPTX by reverse import.

[简体中文](README.zh-CN.md)

## Workflow

```mermaid
flowchart LR
  A["Fixed HTML"] --> B["Source audit"]
  B --> C["Canvas + asset map"]
  C --> D["Artifact Tool rebuild"]
  D --> E["Editable PPTX"]
  E --> F["Reverse-import QA"]
  F -->|"fix visible drift"| D
```

## What it preserves

- Fixed 16:9 canvas geometry and z-order.
- Editable text, cards, panels, tables, grids, callouts, and badges.
- Exact SVG icons, logos, and complex diagrams.
- Native PowerPoint connectors for simple HTML/SVG arrows.
- Source backgrounds without flattening the editable content layer.
- Serial per-page QA for numbered slide folders.

## Install as a Codex Skill

```bash
git clone https://github.com/mapan0424/html-to-pptx-rebuild.git
mkdir -p ~/.codex/skills
cp -R html-to-pptx-rebuild/skills/html-to-pptx-rebuild ~/.codex/skills/
```

Invoke it with:

```text
Use $html-to-pptx-rebuild to convert this fixed-layout HTML slide folder into an editable PPTX and verify it by reverse import.
```

The Skill intentionally delegates PowerPoint authoring to the installed `presentations` Skill and its Artifact Tool runtime.

## Inspect a source folder

```bash
npm run inspect -- ./path/to/html-slide
node skills/html-to-pptx-rebuild/scripts/inspect-html-slide.mjs ./path/to/html-slide --fail-on-risk
```

The inspector reports entry files, canvas candidates, inline SVG complexity, image dimensions, local references, missing files, external assets, and fidelity risks.

## Recommended execution profile

- **Model:** Codex GPT-5.5
- **Reasoning effort:** Medium

Increase reasoning effort for highly dense slides, complicated SVG arrow layers, or difficult rendering drift.

## Project structure

```text
skills/html-to-pptx-rebuild/   Installable Codex Skill
  SKILL.md                     Core agent workflow
  agents/openai.yaml           Skill UI metadata
  references/                  Detailed reconstruction guidance
  scripts/                     Deterministic source inspector
tests/fixtures/basic-slide/    Fixed-layout HTML test fixture
tests/                         Zero-dependency Node tests
ci/github-actions.yml          Ready-to-enable GitHub Actions workflow
```

To enable GitHub Actions, copy `ci/github-actions.yml` to `.github/workflows/ci.yml` using a GitHub credential with workflow-write permission.

## Scope

This is an agent Skill, not a one-command generic browser-to-PPTX converter. HTML varies too widely for a deterministic DOM dump to produce a high-fidelity editable deck without visual reasoning. The bundled inspector makes source discovery deterministic; Codex plus the `presentations` Skill performs reconstruction and visual QA.

## Development

```bash
npm test
node skills/html-to-pptx-rebuild/scripts/inspect-html-slide.mjs tests/fixtures/basic-slide --fail-on-risk
python3 ~/.codex/skills/.system/skill-creator/scripts/quick_validate.py skills/html-to-pptx-rebuild
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution rules.

## License

Apache License 2.0. See [LICENSE](LICENSE).
