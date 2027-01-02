import { navigate } from 'astro:transitions/client';
import type { Cleanup } from './theme';

interface Origin {
  href: string;
  label: string;
  top: number;
  article: string;
  story?: string;
}

function sourceLabel() {
  if (location.pathname === '/') return '首页';
  if (location.pathname.startsWith('/archive/'))
    return document.querySelector('#articles:not([hidden])') ? '文章归档' : '个人轨迹';
  if (location.pathname.startsWith('/about/')) return '关于我';
  if (location.pathname.startsWith('/projects/'))
    return document.querySelector('.project-hero') ? '心屿项目' : '项目';
  return new URLSearchParams(location.search).get('q') ? '搜索结果' : '开发笔记';
}

// 来源只跟随当前历史条目，不把访客的检索词写进文章链接或跨标签页存储。
export function initReadingOrigin(): Cleanup {
  const main = document.querySelector('main');
  if (!main) return () => {};
  const back = main.querySelectorAll<HTMLAnchorElement>(
    '[data-article-back-link], [data-reading-return]',
  );
  const origin: Origin | undefined = history.state?.readingOrigin;
  if (origin && back.length) {
    back.forEach((link) => {
      link.href = origin.href;
      link.textContent = '← 返回' + origin.label;
    });
  }
  const restore: Origin | undefined = history.state?.readingRestore;
  let frame = 0;
  if (restore) {
    const rest = { ...history.state };
    delete rest.readingRestore;
    history.replaceState(rest, '');
    frame = requestAnimationFrame(() => {
      window.scrollTo(0, restore.top);
      const dialog = restore.story
        ? [...main.querySelectorAll<HTMLDialogElement>('[data-story] dialog')].find(
            (node) => node.closest<HTMLElement>('[data-story]')?.dataset.story === restore.story,
          )
        : undefined;
      if (dialog && !dialog.open) dialog.showModal();
      const target = [...(dialog ?? main).querySelectorAll('a')].find(
        (a) => a.pathname === restore.article && a.getClientRects().length,
      );
      target?.focus({ preventScroll: true });
    });
  }
  const follow = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    )
      return;
    const link = event.target.closest('a');
    if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin)
      return;
    if (origin && link.matches('[data-article-back-link],[data-reading-return]')) {
      event.preventDefault();
      void navigate(link.href, { sourceElement: link, state: { readingRestore: origin } });
      return;
    }
    if (origin && link.pathname === location.pathname && link.hash) {
      event.preventDefault();
      void navigate(link.href, { sourceElement: link, state: { readingOrigin: origin } });
      return;
    }
    if (!/^\/notes\/.+/.test(link.pathname) || link.pathname === location.pathname) return;
    const label = sourceLabel();
    const point = back.length
      ? origin
      : {
          href: location.pathname + location.search + location.hash,
          label,
          top: window.scrollY,
          article: link.pathname,
          story: link.closest<HTMLElement>('[data-story]')?.dataset.story,
        };
    if (!point) return;
    // 浏览器“后退”也需要在当前列表筛选完成后恢复位置。
    if (!back.length) history.replaceState({ ...history.state, readingRestore: point }, '');
    event.preventDefault();
    void navigate(link.href, { sourceElement: link, state: { readingOrigin: point } });
  };
  main.addEventListener('click', follow);
  return () => {
    main.removeEventListener('click', follow);
    cancelAnimationFrame(frame);
  };
}
