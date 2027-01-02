import { homeProfile } from './home';

export interface PersonalTimelineEntry {
  id: string;
  dateTime: string;
  period: string;
  phase: string;
  art: 'desk' | 'plane' | 'phone' | 'island' | 'school';
  summary: string;
  notes?: string[];
  title: string;
  description: string;
  href: string;
  destination: string;
}

export const personalTimeline: PersonalTimelineEntry[] = [
  {
    id: 'full-stack-internship',
    art: 'desk',
    summary: '用 React 和 FastAPI 开发企业内部应用。',
    notes: [],
    dateTime: '2026-12',
    period: homeProfile.currentExperience.period,
    phase: '全栈实习',
    title: '开始做 AI 应用全栈开发',
    description: homeProfile.currentExperience.summary,
    href: '/about/#recent',
    destination: '查看近况',
  },
  {
    id: 'jobpilot',
    art: 'plane',
    summary: '让求职助手根据自己确认过的经历写简历。',
    notes: ['langgraph-approval-replay'],
    dateTime: '2026-11',
    period: '2026.11',
    phase: '个人项目',
    title: '写下 JobPilot 的第一版',
    description: '本地 Agent 项目，用已确认的经历生成简历草稿，并在正式写入前等待确认。',
    href: '/projects/jobpilot/',
    destination: '查看 JobPilot',
  },
  {
    id: 'ai-product-internship',
    art: 'phone',
    summary: '在真机上追查侧滑返回时，页面为什么会闪一下。',
    notes: ['first-internship-collaboration', 'ionic-cached-navigation-and-refresh'],
    dateTime: '2026-06',
    period: '2026.06 — 2026.09',
    phase: '跨端实习',
    title: '第一份开发实习',
    description:
      '参与跨平台 AI 产品前端与移动端开发，排查页面返回、任务等待和跨路由状态问题，并在真机上定位缺陷。',
    href: '/projects/ai-chat-app/',
    destination: '查看实习项目',
  },
  {
    id: 'heart-island',
    art: 'island',
    summary: '写下每天的心情，和陌生人匿名交流。',
    notes: ['heart-island-multi-turn-memory', 'mysql-skip-locked-worker'],
    dateTime: '2026-05',
    period: '2026.05 起',
    phase: '个人项目',
    title: '心屿的开始',
    description:
      '维护情绪记录与匿名互助社区，把模型回复改为后台异步任务生成，并补上版本校验与限流。',
    href: '/projects/heart-island/',
    destination: '查看心屿项目',
  },
  {
    id: 'software-engineering',
    art: 'school',
    summary: '从写出一个页面，到弄懂页面里的数据从哪里来。',
    notes: [],
    dateTime: '2024-09',
    period: '2024.09 — 至今',
    phase: '在校学习',
    title: '开始学习软件工程',
    description: '从前后端基础起步，结合项目和实习练习接口设计、数据建模与问题排查。',
    href: '/campus/',
    destination: '查看在校经历',
  },
];
