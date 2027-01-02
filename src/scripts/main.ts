import { initReadingOrigin } from './reading-origin';
import { initActiveSection } from './active-section';
import { initArchiveTimeline } from './archive-timeline';
import { initArticleNavigation } from './article-navigation';
import { initBlogDirectory } from './blog-directory';
import { initPersistentControls, syncPersistentControlViews } from './global-controls';
import { initProjectPreview } from './project-preview';
import { initHomeLiveData } from './home-live-data';
import { initNavigation } from './navigation';
import { initReveal } from './reveal';
import { initTheme, type Cleanup } from './theme';

let cleanupPage: Cleanup | undefined;

/** 统一初始化当前 Astro 页面，并返回所有客户端行为的清理函数。 */
function initPage(): Cleanup {
  if (cleanupPage) return cleanupPage;
  // ClientRouter 会同步目标页的 <html> 属性；每次页面加载都恢复渐进增强标记。
  document.documentElement.classList.add('js');
  initPersistentControls();
  syncPersistentControlViews();

  const cleanups: Cleanup[] = [
    initTheme(),
    initNavigation(),
    initReveal(),
    initActiveSection(),
    initArchiveTimeline(),
    initArticleNavigation(),
    initBlogDirectory(),
    initReadingOrigin(),
    initProjectPreview(),
    initHomeLiveData(),
  ];

  const readyFrame = requestAnimationFrame(() => {
    document.body.classList.add('is-ready');
  });

  const cleanup = () => {
    cancelAnimationFrame(readyFrame);
    cleanups.reverse().forEach((dispose) => dispose());
  };

  cleanupPage = cleanup;
  return cleanup;
}

function disposePage() {
  cleanupPage?.();
  cleanupPage = undefined;
}

document.addEventListener('astro:page-load', initPage);
document.addEventListener('astro:before-swap', (event) => {
  // 在新页面开始绘制前沿用当前主题，避免夜间切页闪回日间。
  event.newDocument.documentElement.dataset.theme = document.documentElement.dataset.theme;
  event.newDocument.documentElement.classList.add('js');
  disposePage();
});

// 没有启用页面转场或脚本在 page-load 之后执行时，仍保证当前页面完成初始化。
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPage, { once: true });
} else {
  initPage();
}
