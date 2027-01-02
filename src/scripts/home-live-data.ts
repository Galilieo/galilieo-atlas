import type { Cleanup } from './theme';
import { initHomeEnvironment } from './home-environment';
import { initGitHubActivity } from './home-github-activity';

/** 两处增强独立初始化，页面切换时终止尚未完成的请求。 */
export function initHomeLiveData(): Cleanup {
  const github = document.querySelector<HTMLElement>('[data-github-activity]');
  const status = document.querySelector<HTMLElement>('[data-home-environment]');
  const cleanups: Cleanup[] = [];
  if (status) cleanups.push(initHomeEnvironment(status));
  if (github) cleanups.push(initGitHubActivity(github));
  return () => cleanups.forEach((dispose) => dispose());
}
