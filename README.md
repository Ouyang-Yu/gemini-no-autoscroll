# Gemini 禁止自动滚动到底部 / Gemini Disable Auto-Scroll

[English](#english) | [中文](#中文)

---

## 中文

一个轻量级油猴（Userscript）脚本，用于阻止 Google Gemini 网页端在发送消息或流式生成回答时自动滚动到底部，方便在长对话或长回复生成期间自由回看上下文。

### 功能特点

- **精准拦截主对话区**：仅拦截 `infinite-scroller`、`main`、`chat-window` 等主对话区域内的程序化滚动。
- **不影响正常交互**：自动放行输入框（`textarea`、`input`、`contenteditable`、`.ql-editor`、`rich-textarea`）以及侧边栏（`nav`、`bard-sidenav`）、菜单和弹窗（`[role="menu"]`、`[role="listbox"]`、`[role="dialog"]`、`.cdk-overlay-container`）。
- **右下角悬浮开关**：提供 `🔒 已禁自动滚动` / `🔓 允许自动滚动` 按钮，随时一键切换，状态通过 `localStorage` 持久化保存（默认开启拦截）。
- **兼容 Trusted Types CSP**：全程使用原生 DOM API，不使用 `innerHTML`，兼容 Google 的 Trusted Types 安全策略。

### 安装方式

1. 在浏览器中安装油猴扩展（如 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)）。
2. 点击下方直链安装脚本：
   - **GitHub Raw 直链安装**：[gemini-no-autoscroll.user.js](https://raw.githubusercontent.com/Ouyang-Yu/gemini-no-autoscroll/main/gemini-no-autoscroll.user.js)
   - **Greasy Fork**：发布后可在此补充 Greasy Fork 脚本主页链接。

### 实现原理

脚本在 `document-start` 阶段注入，对 `Element.prototype` 上的以下滚动接口进行轻量代理拦截：

1. `Element.prototype.scrollIntoView`
2. `Element.prototype.scrollTo` / `scroll` / `scrollBy`
3. `Element.prototype.scrollTop` 的 setter

当触发滚动的目标元素位于主对话容器内且当前处于拦截状态时，脚本会直接忽略该次程序化滚动；用户手动鼠标滚轮/触控板/拖动滚动条不受任何影响。

### 开源协议

[MIT License](./LICENSE)

---

## English

A lightweight userscript that prevents the Google Gemini web interface from automatically scrolling to the bottom when you send a message or while responses are streaming, so you can read earlier context without interruption.

### Features

- **Targeted chat-area blocking**: Only intercepts programmatic scrolling inside the main conversation area (`infinite-scroller`, `main`, `chat-window`).
- **Preserves normal UI scrolling**: Allows scrolling inside text inputs (`textarea`, `input`, `contenteditable`, `.ql-editor`, `rich-textarea`), sidebars (`nav`, `bard-sidenav`), menus, and dialogs (`[role="menu"]`, `[role="listbox"]`, `[role="dialog"]`, `.cdk-overlay-container`).
- **Floating toggle button**: A bottom-right pill button (`🔒 已禁自动滚动` / `🔓 允许自动滚动`) lets you toggle blocking on the fly, persisted in `localStorage` (enabled by default).
- **Trusted Types compatible**: Uses standard DOM APIs without `innerHTML`, complying with Google's Trusted Types CSP.

### Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Install directly from GitHub Raw:
   - [gemini-no-autoscroll.user.js](https://raw.githubusercontent.com/Ouyang-Yu/gemini-no-autoscroll/main/gemini-no-autoscroll.user.js)
   - Greasy Fork link can be added here once published.

### How It Works

Injected at `document-start`, the script wraps `Element.prototype.scrollIntoView`, `scrollTo`/`scroll`/`scrollBy`, and the `Element.prototype.scrollTop` setter. Programmatic scroll calls targeting the main chat container are suppressed when blocking is active, while manual user scrolling remains unaffected.

### License

[MIT License](./LICENSE)
