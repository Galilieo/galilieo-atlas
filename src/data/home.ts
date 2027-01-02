import { siteConfig } from '../config/site';

export const homeProfile = {
  role: siteConfig.author.role,
  summary: '正在做心屿和 JobPilot，关注 Agent 工程与后端开发。',
  currentExperience: {
    title: 'AI 应用开发实习（全栈方向）',
    period: '2026.12 — 至今',
    summary:
      '使用 React 和 FastAPI 开发企业内部风险管理应用，负责前后端功能与采购系统只读数据集成（开发中）。',
  },
} as const;
