# Contributing

Contributions that improve portability, fidelity, deterministic inspection, or QA are welcome.

## Development

```bash
git clone https://github.com/mapan0424/html-to-pptx-rebuild.git
cd html-to-pptx-rebuild
npm test
node skills/html-to-pptx-rebuild/scripts/inspect-html-slide.mjs tests/fixtures/basic-slide --fail-on-risk
```

## Pull request rules

- Keep the inspector dependency-free and compatible with Node.js 18+.
- Do not add user-specific paths, cache versions, credentials, or private assets.
- Keep `SKILL.md` concise; place detailed reconstruction guidance in direct reference files.
- Add a focused fixture and test for inspector changes.
- Preserve serial batch QA and reverse-import verification requirements.
- Do not weaken text editability or permit full-slide screenshot flattening.

Explain the source failure mode, the proposed behavior, and the verification performed. By contributing, you agree that your contribution is licensed under Apache-2.0.
