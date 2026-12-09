# Changelog

## [v1.0.0] - 2026-12-09

### Changed

- 版本号重置为 1.0.0，与鸿蒙 App 1.0.0 同步
- 清理代码注释与文档中的开发过程表述
- 功能内容与 1.2.3 一致

### Fixed

- 格式化不再吞换行：标点后的空白只吃空格和制表符，段落合并与代码围栏破坏已修复
- 样式拼接加分号保护：新增 `appendStyle`，`color:redbackground-color:#fff;` 这类粘连失效不再出现
- 链接/代码块边界：链接地址支持一层嵌套括号，4 反引号围栏可包 3 反引号示例，裸 URL 参数里的 `==` 不再误转荧光笔；裸 URL 在格式化时受保护，不会被标点转换改写
- CSS 清洗加固：`expr/**/ession(` 这类注释绕过可被检出；引号内的分号不再误切声明
- `\r\n` 统一为 `\n`：渲染预处理与文件打开入口均做归一化，行同步高亮不再错位
- 复制兼容模式：隐藏容器获得焦点，编辑区选区与焦点在复制后恢复
- 性能：历史体积改为快照时缓存，字节长度改用 `TextEncoder`，按键输入不再全量重算
- 标题按钮在行首插入前缀，已有的 `#` 前缀会被新级别替换（`# 标题` + H2 → `## 标题`）
- 代码整理：移除注释里的阶段/版本叙述与各节横幅的自我约束式表述，测试钩子说明移至 `tests/README.md`；`render()` 拆为主题内联/H1 包装/代码高亮/斑马纹四个函数，复制三路降级拆为独立函数，主题共用值抽为 `BASE_THEME`，文件名/画布色/Toast 定时器改用变量而非 DOM 读写
- `build.py`：修正占位符检查的缩进、补 `raise ... from exc`、文件读写改 `with`/`read_text`，无 node 的 JS 简易检查可跳过注释与正则字面量

## [v1.2.3] - 2026-12-09

### Changed

- 示例文档改成分标题章节介绍本 App 特色功能：五章（一键复制到公众号 / 九套主题 / 表达力语法 / 基础排版 / 本地文件与版本），每项功能配实时渲染演示，替代原来的通用 Markdown 语法介绍

## [v1.2.2] - 2026-11-29

### Added

- Callout 高亮块：`> [!TIP]` / `[!NOTE]` / `[!WARN]` / `[!DANGER]` 引用块渲染为实色提示卡片（图标+色条），blockquote→section 1:1 互换不影响行同步映射
- 行内扩展语法：`==荧光笔==`（受保护替换为 `<mark>`）、`<kbd>` 键帽、`<sup>/<sub>` 上下标，全内联样式微信安全
- 表格斑马纹：9 套主题各配 zebra 色值，隔行实色底
- 工具栏新增 🖍 荧光笔 / ⌨ 键帽 / 💡 Callout 三个按钮
- AGENTS.md：文档即约束（微信兼容铁律 + 渲染管线要点 + 检查表）
- 手绘标注面板：🖍 选中文字套用 12 种笔触（波浪线×2 / 双下划线 / 直线 / 点状 / 删除线 / 荧光笔 / 歪椭圆圈出 / 歪边框方框 / 括号 / 打叉 / 箭头），全部通过公众号粘贴实测


### Fixed

- 示例文档键帽文案：`Ctrl+K` 明确为「插链接」（此前误写为尚未实现的命令面板）
- 手绘笔触测试页：修复隐藏复制容器与内容容器 `id="fx"` 重名导致的空复制问题

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v1.2.1] - 2026-11-22

### Added

- 编辑-预览行同步高亮：编辑光标所在行，预览里对应的块描边高亮，带「当前行」角标。鼠标点到哪行、方向键移到哪行，预览就高亮哪一块；光标落在空行上时高亮下一块，文末空行高亮上一块；对应块不在视野内时预览自动滚动到它附近。
- 高亮只在工具界面内显示：高亮层是预览的兄弟节点（不在预览内），复制/导出只取预览的克隆，永远带不进公众号 HTML；预览 DOM 元素本身不加任何 class/style，复制/导出输出与 v1.2.0 逐字节一致。
- 显示方式与 md 格式区分：只用描边框 + 角标，不用色块填充——引用块/代码块是背景色块，这里是描边框，一眼就能分清这是工具的定位提示，不是正文格式；暗色预览下描边仍是青色，始终可见。

### Fixed

- 行映射的边界情况：`<details>` 这类块会被解析器拆成开标签/正文/闭标签三个片段，整组只对应预览里的 1 个顶层元素，映射时成组计数；纯链接定义段会被解析器丢掉，映射时按原文定位跳过；元素总数对不上时整篇停用同步，宁可不亮也不亮错。超大文稿（>100KB 或 >800 块）跳过映射，渲染性能与 1.2.0 持平。

## [v1.2.0] - 2026-11-15

### Added

- Hardened build pipeline (`build.py`): input validation, placeholder uniqueness checks, marked/DOMPurify version verification, HTML/JS syntax checks, atomic output replacement, SHA-256 build records (`build-info.json`), and a `--check` mode for CI.
- Automated test suite (`tests/`): unit tests, headless-Chromium smoke tests, localStorage compatibility tests, and GitHub Actions CI.
- Storage capacity reporting and backup prompts: draft/history/image volume statistics, clear failure messages, and an "export MD backup now" recovery path.
- Security hardening: `<style>` tags are now stripped during sanitizing, and dangerous CSS in inline styles (`expression()`, `javascript:` URLs) is cleaned per declaration.

### Fixed

- One-click formatting could corrupt Chinese punctuation into numbers (`你好,世界` became `你好1世界`); the punctuation rule now captures correctly.
- Mobile editing no longer copies or exports a stale preview: copy/export now force a fresh render first.
- Bracket pairing in formatting: `你好(世界)` now formats to `你好（世界）`.
- Images without a MIME type are no longer misread as text; corrupted images and FileReader failures are handled with clear prompts.
- Compatibility copy no longer loses the background between lines: when the ClipboardItem path is unavailable, the old selection-based fallback let the browser strip the outer `<section>` wrappers during selection serialization, so the canvas background between blocks was lost after pasting into the WeChat editor. The fallback now writes the exact HTML via the `copy` event (`clipboardData.setData`), and manual copy from the fallback dialog does the same; the selection-based copy remains only as a last resort.

### Changed

- Internal code is now organized into service sections (Storage, Markdown, Theme, Preview, WeChat Export, Clipboard, File, Image, Draft History, Formatting, UI) inside the single-file source template. No UI, feature, or behavior changes; the delivered `index.html` remains a single offline file and all localStorage keys are unchanged.

## [v1.1.0] - 2026-11-14

### Added

- Theme color palette switcher. Every theme can now be combined with Magenta, Violet, Apricot, Green, Garnet, Ink, Navy, or Xuan. The selected palette is saved locally and applied consistently to preview, WeChat clipboard output, and HTML export.
- Rounded H1 title pill for the “Tech Cyan” theme. The pill follows the active palette.
- Draft history now records the selected theme and color palette, so restoring a snapshot restores the full visual style.

### Changed

- Rebuilt the release from the stable `v1.0.0` codebase and retained its bug fixes and enhancements: one-click formatting, typography tweaks, external-link footnotes, dark-mode preview, MD/HTML export, draft history, and DOMPurify sanitizing.
- Updated the build pipeline to reference `vendor/marked.min.js` and `vendor/purify.min.js`, matching the repository layout and README.
- Expanded browser smoke tests for themes, palettes, export output, H1 pills, formatting, tweaks, and footnotes.

### Removed

- Removed the cloud generation feature and all CloudBase login/cloud-function code to keep the editor fully local and offline.

## [v1.0.0] - 2026-11-08

### Added

- Initial public release of the single-file WeChat Markdown formatter.
- 9 article themes with inline styles and canvas backgrounds.
- WeChat clipboard output with inline styling, background fallbacks, and table `bgcolor` support.
- External-link footnote conversion, formatting tools, typography tweaks, dark-mode preview, draft history, local images, MD/HTML export, and DOMPurify sanitizing.
