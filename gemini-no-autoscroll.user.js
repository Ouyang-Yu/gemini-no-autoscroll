// ==UserScript==
// @name           Gemini 禁止自动滚动到底部
// @name:en        Gemini Disable Auto-Scroll
// @namespace      https://github.com/Ouyang-Yu/gemini-no-autoscroll
// @version        1.0.0
// @description    阻止 Gemini 网页端在发送消息或生成回答时自动滚动到底部，右下角可随时切换开关
// @description:en Prevents Google Gemini web from auto-scrolling to the bottom while sending messages or generating responses, with a floating toggle button.
// @author         Ouyang-Yu
// @license        MIT
// @homepageURL    https://github.com/Ouyang-Yu/gemini-no-autoscroll
// @supportURL     https://github.com/Ouyang-Yu/gemini-no-autoscroll/issues
// @icon           https://www.google.com/s2/favicons?sz=64&domain=gemini.google.com
// @match          https://gemini.google.com/*
// @grant          none
// @run-at         document-start
// ==/UserScript==

(function () {
    'use strict';

    const STORAGE_KEY = 'gemini_block_autoscroll';

    function loadState() {
        try {
            return localStorage.getItem(STORAGE_KEY) !== 'false'; // 默认开启拦截
        } catch {
            return true;
        }
    }

    function saveState(value) {
        try {
            localStorage.setItem(STORAGE_KEY, String(value));
        } catch {
            // 忽略存储受限环境下的异常
        }
    }

    let isBlocked = loadState();

    // 判断是否需要拦截该元素的程序化滚动
    function shouldBlock(el) {
        if (!isBlocked || !el || !(el instanceof Element)) return false;

        // 放行输入框与富文本编辑器，避免输入长文本时无法跟随光标
        if (
            el.tagName === 'TEXTAREA' ||
            el.tagName === 'INPUT' ||
            el.isContentEditable ||
            el.closest('[contenteditable="true"], .ql-editor, rich-textarea')
        ) {
            return false;
        }

        // 放行侧边栏、弹窗、下拉菜单等非主对话区组件
        if (
            el.closest('nav, bard-sidenav, [role="menu"], [role="listbox"], [role="dialog"], .cdk-overlay-container')
        ) {
            return false;
        }

        // 仅拦截主对话区域及其滚动容器
        if (
            el.tagName === 'INFINITE-SCROLLER' ||
            el.closest('main, chat-window, infinite-scroller')
        ) {
            return true;
        }

        return false;
    }

    // 1. 拦截 scrollIntoView
    const origScrollIntoView = Element.prototype.scrollIntoView;
    if (typeof origScrollIntoView === 'function') {
        Element.prototype.scrollIntoView = function (...args) {
            if (shouldBlock(this)) return;
            return origScrollIntoView.apply(this, args);
        };
    }

    // 2. 拦截 scrollTo / scroll / scrollBy
    ['scrollTo', 'scroll', 'scrollBy'].forEach((method) => {
        const orig = Element.prototype[method];
        if (typeof orig === 'function') {
            Element.prototype[method] = function (...args) {
                if (shouldBlock(this)) return;
                return orig.apply(this, args);
            };
        }
    });

    // 3. 拦截直接修改 scrollTop 属性
    const scrollTopDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
    if (scrollTopDesc && scrollTopDesc.get && scrollTopDesc.set) {
        Object.defineProperty(Element.prototype, 'scrollTop', {
            get() {
                return scrollTopDesc.get.call(this);
            },
            set(value) {
                if (shouldBlock(this)) return;
                scrollTopDesc.set.call(this, value);
            },
            configurable: true,
            enumerable: true,
        });
    }

    // 4. 在页面右下角添加一个悬浮开关（不使用 innerHTML，兼容 Google Trusted Types 安全策略）
    function createToggleButton() {
        if (!document.body || document.getElementById('gemini-autoscroll-toggle')) return;

        const btn = document.createElement('button');
        btn.id = 'gemini-autoscroll-toggle';
        btn.type = 'button';

        Object.assign(btn.style, {
            position: 'fixed',
            right: '16px',
            bottom: '16px',
            zIndex: '99999',
            padding: '6px 12px',
            borderRadius: '999px',
            border: '1px solid rgba(128, 128, 128, 0.35)',
            fontSize: '12px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            cursor: 'pointer',
            opacity: '0.65',
            transition: 'opacity 0.2s, background-color 0.2s',
            backdropFilter: 'blur(6px)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        });

        function updateAppearance() {
            btn.setAttribute('aria-pressed', String(isBlocked));
            if (isBlocked) {
                btn.textContent = '🔒 已禁自动滚动';
                btn.title = '当前已禁止自动滚动，点击切换为允许';
                btn.style.backgroundColor = 'rgba(30, 30, 30, 0.85)';
                btn.style.color = '#e8eaed';
            } else {
                btn.textContent = '🔓 允许自动滚动';
                btn.title = '当前允许自动滚动，点击切换为禁止';
                btn.style.backgroundColor = 'rgba(240, 244, 249, 0.9)';
                btn.style.color = '#1f1f1f';
            }
        }

        btn.addEventListener('mouseenter', () => (btn.style.opacity = '1'));
        btn.addEventListener('mouseleave', () => (btn.style.opacity = '0.65'));
        btn.addEventListener('click', () => {
            isBlocked = !isBlocked;
            saveState(isBlocked);
            updateAppearance();
        });

        updateAppearance();
        document.body.appendChild(btn);
    }

    function mountButton() {
        if (document.body) {
            createToggleButton();
            return;
        }
        if (document.documentElement) {
            const observer = new MutationObserver(() => {
                if (document.body) {
                    observer.disconnect();
                    createToggleButton();
                }
            });
            observer.observe(document.documentElement, { childList: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountButton, { once: true });
    } else {
        mountButton();
    }
})();
