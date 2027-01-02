import type { Cleanup } from './theme';
export function initNavigation(): Cleanup {
  const toggle = document.querySelector<HTMLButtonElement>('#drop');
  const menu = document.querySelector<HTMLElement>('#submenu');
  if (!toggle || !menu) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  function setMenu(open: boolean) {
    if (!toggle || !menu) return;
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '收起关于子目录' : '展开关于子目录');
  }
  toggle.addEventListener(
    'click',
    (event) => {
      setMenu(menu.hidden);
      if (!menu.hidden && event.detail === 0) menu.querySelector('a')?.focus();
    },
    { signal },
  );
  const dismiss = (event: Event) => {
    if (
      event.target instanceof Element &&
      (!event.target.closest('.about-pair') ||
        (event.type === 'click' && event.target.closest('a')))
    )
      setMenu(false);
  };
  document.addEventListener('click', dismiss, { signal });
  document.addEventListener('focusin', dismiss, { signal });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        toggle.focus();
      }
    },
    { signal },
  );
  document.querySelector('#printCV')?.addEventListener('click', () => window.print(), { signal });
  const clocks = Array.from(document.querySelectorAll<HTMLTimeElement>('[data-site-time]'));
  const timeZoneStorageKey = 'galilieo:site-time-zone';
  const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let preferredTimeZone = browserTimeZone;
  try {
    preferredTimeZone = sessionStorage.getItem(timeZoneStorageKey) || browserTimeZone;
  } catch {
    // Session storage 不可用时继续使用浏览器时区。
  }
  if (preferredTimeZone)
    clocks.forEach((clock) => {
      clock.dataset.siteTimeZone = preferredTimeZone;
    });
  const dateTimeOptions = {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  } satisfies Intl.DateTimeFormatOptions;
  const createTimeFormatter = (timeZone: string) => {
    try {
      return new Intl.DateTimeFormat('zh-CN', {
        timeZone,
        ...dateTimeOptions,
      });
    } catch {
      return new Intl.DateTimeFormat('zh-CN', {
        timeZone: 'Asia/Shanghai',
        ...dateTimeOptions,
      });
    }
  };
  const updateClocks = () => {
    const now = new Date();
    clocks.forEach((clock) => {
      const formatter = createTimeFormatter(clock.dataset.siteTimeZone ?? 'Asia/Shanghai');
      clock.textContent = formatter.format(now);
      clock.dateTime = now.toISOString();
    });
  };
  const onTimeZoneChange = (event: Event) => {
    if (!(event instanceof CustomEvent) || typeof event.detail !== 'string') return;
    clocks.forEach((clock) => {
      clock.dataset.siteTimeZone = event.detail;
    });
    try {
      sessionStorage.setItem(timeZoneStorageKey, event.detail);
    } catch {
      // 时区仍会更新，只是不跨页面保留。
    }
    updateClocks();
  };

  document.addEventListener('site:time-zone-change', onTimeZoneChange, { signal });
  let clockTimer: number | undefined;
  const tick = () => {
    window.clearTimeout(clockTimer);
    if (!clocks.length || document.hidden) return;
    updateClocks();
    clockTimer = window.setTimeout(tick, 60000 - (Date.now() % 60000));
  };
  if (clocks.length) document.addEventListener('visibilitychange', tick, { signal });
  tick();
  return () => {
    controller.abort();
    window.clearTimeout(clockTimer);
    setMenu(false);
  };
}
