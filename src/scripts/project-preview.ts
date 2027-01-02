import type { Cleanup } from './theme';

export function initProjectPreview(): Cleanup {
  const gallery = document.querySelector<HTMLElement>('#gallery');
  const dialog = document.querySelector<HTMLDialogElement>('#zoom');
  if (!gallery || !dialog) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const phone = window.matchMedia('(max-width: 640px)');
  const slides = Array.from(gallery.querySelectorAll<HTMLPictureElement>('[data-slide]'));
  const tabs = gallery.querySelectorAll<HTMLButtonElement>('[data-view]');
  const open = gallery.querySelector<HTMLButtonElement>('#openView')!;
  const expand = gallery.querySelector<HTMLButtonElement>('#expand')!;
  const swap = dialog.querySelector<HTMLButtonElement>('#swapDevice')!;
  const zoom = dialog.querySelector('img')!;
  let view = phone.matches ? 'detail' : 'sample';
  let mobile = phone.matches;
  const choose = () => {
    gallery.dataset.current = view;
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    expand.textContent = view === 'art' ? '查看全图' : '示例数据 · 查看全图';
  };
  const updateZoom = () => {
    const slide = slides.find(
      (item) =>
        item.dataset.slide === view && item.dataset.mode === document.documentElement.dataset.theme,
    )!;
    const image = slide.querySelector('img')!;
    const small = mobile && view !== 'art';
    dialog.classList.toggle('mobile-preview', small);
    dialog.classList.toggle('art-preview', view === 'art');
    swap.hidden = view === 'art';
    swap.textContent = small ? '查看桌面版' : '查看手机版';
    dialog.querySelector('#zoomLabel')!.textContent =
      view === 'art' ? '心屿 · 项目插画' : '心屿 · 示例数据';
    zoom.src = small ? slide.querySelector('source')!.srcset : image.src;
    zoom.alt = image.alt;
    dialog.scrollTo(0, 0);
  };
  const show = () => {
    mobile = phone.matches;
    updateZoom();
    dialog.showModal();
  };
  tabs.forEach((b) =>
    b.addEventListener(
      'click',
      () => {
        view = b.dataset.view!;
        choose();
      },
      { signal },
    ),
  );
  choose();
  open.disabled = false;
  open.addEventListener('click', show, { signal });
  expand.addEventListener('click', show, { signal });
  swap.addEventListener(
    'click',
    () => {
      mobile = !mobile;
      updateZoom();
    },
    { signal },
  );
  dialog.querySelector('#closeZoom')!.addEventListener('click', () => dialog.close(), { signal });
  dialog.addEventListener(
    'click',
    (e) => {
      if (e.target === dialog) dialog.close();
    },
    { signal },
  );
  const save = document.querySelector<HTMLButtonElement>('#save')!;
  const status = document.querySelector<HTMLElement>('#status')!;
  const steps = [
    ['示例心情 · 仅作演示', '保存心情 →'],
    ['已保存，可以离开了。AI 正在生成回复。', '查看示例回复 →'],
    ['示例回复 · 那段绕远的路，给了你一场晚霞。', '重新演示 ↺'],
  ];
  let step = 0;
  save.addEventListener(
    'click',
    () => {
      step = (step + 1) % steps.length;
      [status.textContent, save.textContent] = steps[step];
    },
    { signal },
  );
  return () => {
    controller.abort();
    dialog.close();
  };
}
