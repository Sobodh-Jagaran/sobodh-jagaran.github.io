import { navigateTo, withBase } from '../services/router.js';

export const el = (tag, props = {}, children = []) => {
    const element = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
        if (key === 'className' || key === 'class') {
            element.className = value;
        } else if (key === 'style' && typeof value === 'object') {
            Object.assign(element.style, value);
        } else if (key.startsWith('on') && typeof value === 'function') {
            const eventName = key.toLowerCase().substring(2);
            element.addEventListener(eventName, value);
        } else {
            element.setAttribute(key, value);
        }
    });
    if (Array.isArray(children)) {
        children.forEach(child => {
            if (child) element.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
        });
    } else if (typeof children === 'string' || typeof children === 'number') {
        element.textContent = children;
    } else if (children instanceof HTMLElement) {
        element.appendChild(children);
    }
    return element;
};

export const icon = (iconName, className = '') => {
    return el('i', { 'data-lucide': iconName, class: `${className}`  });
};

/**
 * Lucide replaces <i data-lucide> with <svg> in place. Re-running it is safe:
 * after the first pass there are no matching <i> nodes left to duplicate.
 */
export const refreshIcons = () => {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }
};

/**
 * Build an anchor that uses the router for site-internal paths but stays a
 * real link for crawlers, middle-click, ctrl-click and no-JS.
 */
export const link = (href, children, props = {}) => {
    const internal = typeof href === 'string'
        && href.startsWith('/')
        && !href.startsWith('//');
    const opensNewTab = props.target === '_blank';

    const anchor = el('a', {
        ...props,
        href: internal ? withBase(href) : href,
        ...(internal && !opensNewTab ? { 'data-nav': href.split(/[?#]/)[0] } : {}),
    }, children);

    if (!internal || opensNewTab) return anchor;

    anchor.addEventListener('click', (event) => {
        if (event.defaultPrevented) return;
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigateTo(href);
    });

    return anchor;
};

export const clear = (element) => {
    if (element) element.innerHTML = '';
};
