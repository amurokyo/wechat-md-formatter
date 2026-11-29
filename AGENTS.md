# AGENTS.md — MD 排版台开发约束

> 本文件是给所有接手本项目的 AI Agent 和人类开发者的行为规范。
> 改代码前必读；这里的每条铁律都来自真实踩坑，违反一条，公众号粘贴就会出问题。

## 1. 项目定位

单文件微信公众号 Markdown 排版工具。**产品形态 = 一个 index.html**，零依赖、离线可用、数据不出本机。

## 2. 目录结构

```
├── index.html          # 构建产物（勿手改，由 build.py 生成）
├── editor.src.html     # 唯一源模板，业务代码全部在这里（按 14 个 Service 分区注释）
├── build.py            # 构建：src + vendor 库块 → index.html，写 build-info.json（含 sha256）
├── vendor/             # marked v12.0.2 / DOMPurify 3.4.17，保存的是 <script> 块原文（含首尾换行），勿当普通 JS 引用
├── tests/              # smoke / unit / security / perf 测试（node tests/xxx.mjs）
├── CHANGELOG.md        # 每个版本必须补一条
└── build-info.json     # 构建元信息（自动生成）
```

## 3. 微信兼容铁律（最高优先级）

公众号编辑器（ProseMirror 底层）粘贴时的真实规则，违反即翻车：

1. **所有样式必须内联** `style=""`。`<style>` 标签、class、id 全部会被丢弃。
2. **内联样式字符串里禁止双引号**。字体名一律不带引号（`PingFang SC` 合法）。双引号会把 `style="..."` 属性从中间截断，且无任何报错。
3. **背景只用实色** `background-color:#xxxxxx`。渐变、外部背景图、`background-image` 在粘贴时会被剥掉。
4. **容器用 `<section>`，不用 `<div>`**。ProseMirror 白名单没有 div，整块连内容一起吞。
5. **粘贴会拍平外层容器**。背景必须三层保险：外层大 section 挂背景 + 内层容器挂背景 + 每个顶层块元素各自挂背景。
6. **表格单元格加 `bgcolor` 属性兜底**（老式 HTML 属性，微信不剥）。
7. **空元素会被吃**：空 `<section>` 粘贴即消失，需要占位时塞 `<br/>`。
8. **正文禁入**：`<svg>`、`<script>`、`<iframe>`、伪元素（::before/::after）、`@keyframes` 动画、`position:absolute/fixed`、外部背景图。编辑器 UI 特效不受此限，但绝不能进复制管线。
9. **所有输出过 DOMPurify**（`cleanHTML`），复制出口是唯一关卡。
10. **行内扩展语法做受保护替换**：代码块/行内代码/链接地址不参与任何文本变换（参照 `preprocessInline` / `formatMarkdown` 的分段模式）。

## 4. 渲染管线要点（改 render 前必读）

- `render()` 用 `marked.lexer` 一次产 token，`parser(tokens)` 与 `lineMap` 共用，别再单独 lex。
- 行同步高亮（1.2.1）依赖「源码行数 = 顶层元素数」的映射校验，失败会自动停用。**任何预处理必须保持换行数不变**（如 `==x==` → `<mark>x</mark>`），块级元素 1:1 互换（如 blockquote → callout section）不破坏映射。
- `<p>` 的行距/间距微调通过 `tweakPCss()` 追加在主题样式之后（同声明内后值覆盖前值）。
- 新增标签样式加进 `map` 对象 + 主题字段，不要另起遍历。

## 5. 构建与验证

```bash
python build.py          # 产出 index.html + build-info.json（含 sha256）
node tests/unit.mjs      # 单元测试（纯 node，无浏览器依赖）
node tests/smoke.mjs     # 冒烟（需浏览器环境）
```

- 构建自检：占位符全部替换、微信兼容特征（bgcolor / 三层背景 / cleanHTML）在产物中存在。
- 改完先本地构建 + 跑测试，再提交。

## 6. 提交与发布

- 提交信息格式：`feat(vX.Y.Z): ...` / `fix(...)` / `build(...)` / `docs(...)` / `test(...)`。
- 每个版本：更新 CHANGELOG.md → 构建验证 → git tag vX.Y.Z → GitHub Release（附件带 index.html）→ workbuddy 站点重新发布。
- 旧分享链接不可复用：应用被删除后需换目录重新发布（见 workbuddy 平台规则）。

## 7. 新增功能的兼容性检查表

- [ ] 输出 HTML 全部内联样式，无 class/style 标签
- [ ] 无双引号进入 style 属性值
- [ ] 背景为实色 hex
- [ ] 无 svg/script/伪元素/动画进入复制输出
- [ ] 预处理不改变源码行数与顶层元素数
- [ ] DOMPurify 之后仍有预期样式（DOMPurify 允许 style 属性与 bgcolor）
- [ ] 手绘标注笔触只用 `handdrawn-test.html` 实测存活的写法，新增笔触必须先做粘贴实测
- [ ] build.py 构建通过、tests/unit.mjs 通过
