import type { Cleanup } from './theme';

export function initArticleNavigation(): Cleanup {
  const reader = document.querySelector<HTMLElement>('.read');
  const body = reader?.querySelector<HTMLElement>('.prose');
  const progress = reader?.querySelector<HTMLElement>('#progress');
  if (!reader || !body || !progress) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const links = reader.querySelectorAll<HTMLAnchorElement>('[data-reading-toc-link]');
  const headings = [...body.querySelectorAll<HTMLElement>('h2[id],h3[id]')];
  const mobile = reader.querySelector<HTMLDetailsElement>('details[data-reading-navigation]');
  let frame = 0;
  let active: string | undefined;
  const update = () => {
    frame = 0;
    const total = Math.max(
      1,
      body.getBoundingClientRect().bottom + window.scrollY - window.innerHeight,
    );
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / total))})`;
    const heading =
      window.scrollY >= total
        ? headings.at(-1)
        : (headings.findLast((h) => h.getBoundingClientRect().top <= 110) ?? headings[0]);
    if (heading?.id === active) return;
    active = heading?.id;
    links.forEach((link) => {
      if (link.getAttribute('href') === '#' + active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  links.forEach((link) =>
    link.addEventListener(
      'click',
      () => {
        if (mobile) mobile.open = false;
      },
      { signal },
    ),
  );
  const size = reader.querySelector<HTMLButtonElement>('.type');
  size?.addEventListener(
    'click',
    () => {
      const anchor = [...body.children].find((item) => item.getBoundingClientRect().bottom > 0);
      const offset = anchor?.getBoundingClientRect().top;
      const large = reader.classList.toggle('large');
      size.setAttribute('aria-pressed', String(large));
      size.setAttribute('aria-label', large ? '恢复字号' : '放大正文');
      size.textContent = large ? 'A－' : 'A＋';
      if (anchor && offset !== undefined)
        window.scrollBy(0, anchor.getBoundingClientRect().top - offset);
      schedule();
    },
    { signal },
  );
  const resetTimers = new Set<number>();
  for (const pre of body.querySelectorAll('pre')) {
    const code = pre.querySelector('code');
    if (!code || pre.parentElement?.classList.contains('code')) continue;
    const block = document.createElement('div');
    block.className = 'code';
    const bar = document.createElement('div');
    const button = document.createElement('button');
    button.textContent = '复制代码';
    button.setAttribute('aria-live', 'polite');
    bar.append((pre.dataset.language || 'code').toUpperCase(), button);
    pre.before(block);
    block.append(bar, pre);
    button.addEventListener(
      'click',
      async () => {
        try {
          await navigator.clipboard.writeText(code.textContent || '');
          button.textContent = '已复制';
        } catch {
          if (signal.aborted) return;
          const range = document.createRange();
          range.selectNodeContents(code);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
          button.textContent = '已选中，可手动复制';
        }
        if (signal.aborted) return;
        const timer = window.setTimeout(() => {
          button.textContent = '复制代码';
          resetTimers.delete(timer);
        }, 2000);
        resetTimers.add(timer);
      },
      { signal },
    );
    signal.addEventListener('abort', () => block.replaceWith(pre), { once: true });
  }
  window.addEventListener('scroll', schedule, { passive: true, signal });
  window.addEventListener('resize', schedule, { signal });
  update();
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    resetTimers.forEach(window.clearTimeout);
  };
}
