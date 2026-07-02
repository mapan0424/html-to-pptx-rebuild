# HTML to PPTX Rebuild

**把固定布局 HTML 幻灯片高保真重建为可编辑 PowerPoint。**

本项目同时提供 Codex Skill 和零依赖 HTML 幻灯片检查器。它指导智能体把 HTML 当作固定 PPT 画布，保留精确坐标与层级，把文字、表格、卡片和箭头重建为 PowerPoint 对象，原样嵌入 SVG，并通过反向导入验证最终 PPTX。

[English](README.md)

## 工作流程

![HTML 到可编辑 PPTX 的重建流程](docs/workflow.png)

## 核心能力

- 保留固定 16:9 画布、坐标和图层顺序。
- 文字、表格、卡片、面板、标注和徽章保持可编辑。
- SVG 图标、Logo 和复杂图形保持矢量清晰度。
- 简单 HTML/SVG 箭头转换为 PowerPoint 原生连接线。
- 背景图与可编辑内容层分离。
- 批量页面严格逐页生成、预览、反向导入和修正。

## 安装

```bash
git clone https://github.com/mapan0424/html-to-pptx-rebuild.git
mkdir -p ~/.codex/skills
cp -R html-to-pptx-rebuild/skills/html-to-pptx-rebuild ~/.codex/skills/
```

调用示例：

```text
使用 $html-to-pptx-rebuild 把这个固定布局 HTML 文件夹转换成可编辑 PPTX，并通过反向导入完成验证。
```

该 Skill 会调用已安装的 `presentations` Skill 与 Artifact Tool 完成 PowerPoint 生成。

## 检查 HTML 源文件

```bash
npm run inspect -- ./path/to/html-slide
node skills/html-to-pptx-rebuild/scripts/inspect-html-slide.mjs ./path/to/html-slide --fail-on-risk
```

检查器会输出入口文件、画布候选尺寸、SVG 复杂度、图片尺寸、资源引用、缺失文件、外部依赖和保真风险。

仓库内提供 `ci/github-actions.yml`。使用具备 workflow 写入权限的 GitHub 凭据，将其复制到 `.github/workflows/ci.yml` 即可启用 Actions。

## 推荐运行配置

- **模型：** Codex GPT-5.5
- **思考强度：** 中度（Medium）

极高密度页面、复杂 SVG 箭头层或难以收敛的渲染偏差可提高思考强度。

## 项目定位

这是智能体 Skill，而不是简单的“一条命令把任意网页转 PPTX”工具。HTML 的实现差异很大，单纯导出 DOM 很难兼顾视觉保真和 PowerPoint 可编辑性；检查脚本负责确定性审计，Codex 与 `presentations` Skill 负责重建和视觉回归。

## 开发验证

```bash
npm test
node skills/html-to-pptx-rebuild/scripts/inspect-html-slide.mjs tests/fixtures/basic-slide --fail-on-risk
python3 ~/.codex/skills/.system/skill-creator/scripts/quick_validate.py skills/html-to-pptx-rebuild
```

## 开源协议

Apache License 2.0，详见 [LICENSE](LICENSE)。
