import { siteConfig } from '../config/site';

export const homeProfile = {
  role: siteConfig.author.role,
  summary:
    '我在读软件工程，现在做 AI 应用全栈实习。业余在做「心屿」和 JobPilot，记录从移动端交互到后端服务、异步任务和 Agent 的开发实践。',
  currentExperience: {
    title: 'AI 应用开发实习（全栈方向）',
    period: '2026.12 — 至今',
    summary: '参与企业应用的全栈开发，使用 React 和 FastAPI，做页面、接口和数据流程。',
  },
} as const;
