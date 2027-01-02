const navigationAliases: Readonly<Record<string, readonly string[]>> = {
  '/blog': ['/blog', '/notes'],
};

const normalizePath = (path: string) => (path === '/' ? path : path.replace(/\/+$/, ''));

/** 将详情路由归入对应的主导航栏目。 */
export function isNavigationPathActive(itemHref: string, currentPath: string) {
  const itemPath = normalizePath(itemHref);
  const path = normalizePath(currentPath);
  if (itemPath === '/') return path === '/';
  const prefixes = navigationAliases[itemPath] ?? [itemPath];
  return prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export const siteConfig = {
  name: 'Galilieo Atlas',
  title: 'Galilieo Atlas — 项目与开发笔记',
  description: '软件工程专业学生，主要做 AI 应用与全栈开发，记录个人项目、实习实践和开发笔记。',
  url: 'https://galilieo.cn',
  email: 'jiangdavis021@gmail.com',
  qqEmail: '2930382766@qq.com',
  github: 'https://github.com/Galilieo',
  githubUsername: 'Galilieo',
  knowledgeLibraryUrl: 'https://notes.galilieo.cn/',
  heartIsland: 'https://heart-island.cn',
  defaultSeoImage: '/images/galilieo-header.jpg',
  author: {
    name: 'Galilieo',
    location: '上海',
    role: 'AI 应用与全栈开发 / 软件工程学生',
  },
  homeStatus: {
    timeZone: 'Asia/Shanghai',
    latitude: 31.2304,
    longitude: 121.4737,
  },
  navigation: [
    { label: '首页', href: '/' },
    { label: '项目', href: '/projects' },
    { label: '博客', href: '/blog' },
    { label: '归档', href: '/archive' },
    { label: '关于', href: '/about' },
  ],
  aboutLinks: [
    { label: '关于我', href: '/about/' },
    { label: '我的简历', href: '/about/resume/' },
  ],
  socialLinks: [
    { label: 'GitHub', href: 'https://github.com/Galilieo' },
    { label: '心屿', href: 'https://heart-island.cn' },
  ],
} as const;

export type SiteConfig = typeof siteConfig;

/** 公开页面只链接到阅读器首页，禁止输出私库文件路径或登录参数。 */
export function resolveKnowledgeReader(value?: string, dev = false) {
  const configured = value?.trim();
  if (configured === 'off' || configured === 'none') return undefined;
  const address = configured || siteConfig.knowledgeLibraryUrl;
  const url = URL.canParse(address) ? new URL(address) : undefined;
  const local = dev && url?.protocol === 'http:' && url.hostname === '127.0.0.1';
  if (!url || (!local && url.protocol !== 'https:') || url.href !== url.origin + '/') {
    throw new Error(
      'ATLAS_KNOWLEDGE_URL 只允许阅读器的 HTTPS 根地址，不能包含凭据、文件路径、查询或片段。',
    );
  }
  return { href: url.href, local };
}
