import type { Cleanup } from './theme';

export interface GitHubEvent {
  id: string;
  type: string;
  created_at: string;
  repo?: { name?: string };
}

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface GitHubContributionsPayload {
  total?: Record<string, number>;
  contributions: GitHubContributionDay[];
}

export interface GitHubWallCell {
  date: string;
  count: number;
  level: number;
  empty?: boolean;
}

export interface GitHubContributionWall {
  weeks: number;
  cells: GitHubWallCell[];
  monthLabels: string[];
  totalCount: number;
  windowActiveDays: number;
  currentStreak: number;
  longestStreak: number;
  rangeStart: string;
  rangeEnd: string;
}

interface GitHubEventsCache {
  savedAt: number;
  events: GitHubEvent[];
}

interface GitHubContributionsCache {
  savedAt: number;
  data: GitHubContributionsPayload;
}

export interface GitHubActivityCell {
  date: string;
  count: number;
  level: number;
}

export interface GitHubActivitySnapshot {
  cells: GitHubActivityCell[];
  eventCount: number;
  eventCountLabel: string;
  eventSummary: string;
  activeDayCount: number;
  latestRepository?: string;
}

const CONTRIBUTIONS_CACHE_KEY = 'galilieo:github-contributions:v2';
const GITHUB_CACHE_TTL = 30 * 60 * 1000;
const GITHUB_DAYS = 30;
const DEFAULT_WALL_WEEKS = 20;
const shanghaiDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function dateKey(date: Date) {
  return shanghaiDateFormatter.format(date);
}

function parseUtcDate(key: string) {
  return new Date(`${key}T00:00:00Z`);
}

function formatDateKeyUtc(date: Date) {
  return date.toISOString().slice(0, 10);
}

function isGitHubEvent(value: unknown): value is GitHubEvent {
  if (!value || typeof value !== 'object') return false;
  const event = value as Partial<GitHubEvent>;
  return (
    typeof event.id === 'string' &&
    typeof event.type === 'string' &&
    typeof event.created_at === 'string'
  );
}

function isContributionDay(value: unknown): value is GitHubContributionDay {
  if (!value || typeof value !== 'object') return false;
  const day = value as Partial<GitHubContributionDay>;
  return (
    typeof day.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
    typeof day.count === 'number' &&
    Number.isFinite(day.count) &&
    day.count >= 0 &&
    typeof day.level === 'number' &&
    Number.isFinite(day.level)
  );
}

export function parseGitHubEvents(payload: unknown): GitHubEvent[] | undefined {
  return Array.isArray(payload) ? payload.filter(isGitHubEvent) : undefined;
}

export function parseGitHubContributions(payload: unknown): GitHubContributionsPayload | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const raw = payload as { total?: unknown; contributions?: unknown };
  if (!Array.isArray(raw.contributions)) return undefined;
  const contributions = raw.contributions
    .filter(isContributionDay)
    .map((day) => ({
      date: day.date,
      count: Math.trunc(day.count),
      level: Math.min(4, Math.max(0, Math.trunc(day.level))),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (contributions.length === 0) return undefined;

  let total: Record<string, number> | undefined;
  if (raw.total && typeof raw.total === 'object') {
    const entries = Object.entries(raw.total as Record<string, unknown>).filter(
      (entry): entry is [string, number] =>
        typeof entry[1] === 'number' && Number.isFinite(entry[1]),
    );
    if (entries.length > 0) total = Object.fromEntries(entries);
  }
  return { total, contributions };
}

export function isGitHubCacheFresh(savedAt: number, now = Date.now()) {
  return now - savedAt < GITHUB_CACHE_TTL;
}

export function createGitHubContributionWall(
  data: GitHubContributionsPayload,
  weeks = DEFAULT_WALL_WEEKS,
): GitHubContributionWall {
  const safeWeeks = Math.max(1, Math.trunc(weeks));
  const sorted = [...data.contributions].sort((a, b) => a.date.localeCompare(b.date));
  const byDate = new Map(sorted.map((day) => [day.date, day]));

  const lastDate = parseUtcDate(sorted[sorted.length - 1].date);
  const lastDow = lastDate.getUTCDay(); // 0 = Sunday .. 6 = Saturday
  const lastWeekStart = new Date(lastDate);
  lastWeekStart.setUTCDate(lastDate.getUTCDate() - lastDow);
  const windowStart = new Date(lastWeekStart);
  windowStart.setUTCDate(lastWeekStart.getUTCDate() - (safeWeeks - 1) * 7);

  const cells: GitHubWallCell[] = [];
  const monthLabels: string[] = [];
  let prevMonth = -1;
  let windowActiveDays = 0;

  for (let weekIndex = 0; weekIndex < safeWeeks; weekIndex += 1) {
    const weekDate = new Date(windowStart);
    weekDate.setUTCDate(windowStart.getUTCDate() + weekIndex * 7);
    const month = weekDate.getUTCMonth() + 1;
    // Pick the first day of this week column, or switch label when the month starts inside this week
    let label = '';
    for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
      const current = new Date(weekDate);
      current.setUTCDate(weekDate.getUTCDate() + dayOffset);
      if (current.getUTCDate() === 1 || (weekIndex === 0 && dayOffset === 0)) {
        const m = current.getUTCMonth() + 1;
        if (m !== prevMonth) {
          label = `${m}月`;
          prevMonth = m;
        }
        break;
      }
    }
    if (weekIndex === 0 && !label) {
      label = `${month}月`;
      prevMonth = month;
    }
    monthLabels.push(label);

    for (let dow = 0; dow < 7; dow += 1) {
      const current = new Date(weekDate);
      current.setUTCDate(weekDate.getUTCDate() + dow);
      const key = formatDateKeyUtc(current);
      if (current > lastDate) {
        cells.push({ date: key, count: 0, level: 0, empty: true });
        continue;
      }
      const entry = byDate.get(key);
      const count = entry?.count ?? 0;
      const level = count === 0 ? 0 : Math.min(4, Math.max(1, entry?.level ?? 1));
      if (count > 0) windowActiveDays += 1;
      cells.push({ date: key, count, level });
    }
  }

  let longestStreak = 0;
  let running = 0;
  for (const day of sorted) {
    if (day.count > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  let currentStreak = 0;
  let cursor = sorted.length - 1;
  // Allow today to still be 0 without breaking yesterday's active streak
  if (cursor >= 0 && sorted[cursor].count === 0) cursor -= 1;
  while (cursor >= 0 && sorted[cursor].count > 0) {
    currentStreak += 1;
    cursor -= 1;
  }

  const summedTotal = sorted.reduce((sum, day) => sum + day.count, 0);
  const totalCount =
    typeof data.total?.lastYear === 'number' ? Math.trunc(data.total.lastYear) : summedTotal;

  return {
    weeks: safeWeeks,
    cells,
    monthLabels,
    totalCount,
    windowActiveDays,
    currentStreak,
    longestStreak,
    rangeStart: formatDateKeyUtc(windowStart),
    rangeEnd: formatDateKeyUtc(lastDate),
  };
}

export function createGitHubActivitySnapshot(
  events: GitHubEvent[],
  now = new Date(),
): GitHubActivitySnapshot {
  const todayKey = dateKey(now);
  const today = parseUtcDate(todayKey);
  const start = new Date(today);
  start.setUTCDate(today.getUTCDate() - (GITHUB_DAYS - 1));
  const startKey = formatDateKeyUtc(start);

  const eventsInWindow = events.filter((event) => {
    const createdAt = new Date(event.created_at);
    if (Number.isNaN(createdAt.getTime())) return false;
    const key = dateKey(createdAt);
    return key >= startKey && key <= todayKey;
  });
  const dailyCounts = new Map<string, number>();
  for (const event of eventsInWindow) {
    const key = dateKey(new Date(event.created_at));
    dailyCounts.set(key, (dailyCounts.get(key) ?? 0) + 1);
  }

  const counts = Array.from({ length: GITHUB_DAYS }, (_, dayIndex) => {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + dayIndex);
    const key = formatDateKeyUtc(day);
    return { date: key, count: dailyCounts.get(key) ?? 0 };
  });
  const peak = Math.max(1, ...counts.map(({ count }) => count));
  const cells = counts.map(({ date, count }) => ({
    date,
    count,
    level: count === 0 ? 0 : Math.max(1, Math.ceil((count / peak) * 4)),
  }));
  const eventCount = eventsInWindow.length;
  const eventCountLabel = eventCount >= 100 ? '100+' : String(eventCount);

  return {
    cells,
    eventCount,
    eventCountLabel,
    eventSummary: eventCount >= 100 ? `至少 ${eventCountLabel}` : eventCountLabel,
    activeDayCount: cells.filter(({ count }) => count > 0).length,
    latestRepository: eventsInWindow
      .find((event) => event.repo?.name)
      ?.repo?.name?.split('/')
      .pop(),
  };
}

function readContributionsCache(): GitHubContributionsCache | undefined {
  try {
    const raw = localStorage.getItem(CONTRIBUTIONS_CACHE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<GitHubContributionsCache>;
    const data = parseGitHubContributions(parsed.data);
    if (typeof parsed.savedAt !== 'number' || !data) return undefined;
    return { savedAt: parsed.savedAt, data };
  } catch {
    return undefined;
  }
}

function writeContributionsCache(data: GitHubContributionsPayload) {
  try {
    localStorage.setItem(
      CONTRIBUTIONS_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), data } satisfies GitHubContributionsCache),
    );
  } catch {
    // 存储不可用时仍可展示本次请求结果。
  }
}

function renderWallCells(
  grid: HTMLElement,
  monthsRow: HTMLElement | null,
  cells: GitHubWallCell[],
  weeks: number,
  monthLabels: string[],
  unitLabel: string,
) {
  grid.style.setProperty('--wall-weeks', String(weeks));
  const fragment = document.createDocumentFragment();
  for (const cellData of cells) {
    const cell = document.createElement('span');
    cell.dataset.githubCell = '';
    if (cellData.empty) {
      cell.dataset.empty = '';
      cell.setAttribute('aria-hidden', 'true');
    } else {
      cell.dataset.level = String(cellData.level);
      cell.title = `${cellData.date} · ${cellData.count} ${unitLabel}`;
    }
    fragment.append(cell);
  }
  grid.replaceChildren(fragment);
  grid.classList.add('is-loaded');

  if (monthsRow) {
    monthsRow.style.setProperty('--wall-weeks', String(weeks));
    const monthFragment = document.createDocumentFragment();
    for (const label of monthLabels) {
      const span = document.createElement('span');
      span.textContent = label;
      monthFragment.append(span);
    }
    monthsRow.replaceChildren(monthFragment);
  }
}

function renderContributionWall(
  card: HTMLElement,
  data: GitHubContributionsPayload,
  cached = false,
) {
  const grid = card.querySelector<HTMLElement>('[data-github-grid]');
  const monthsRow = card.querySelector<HTMLElement>('[data-github-months]');
  const summary = card.querySelector<HTMLElement>('[data-github-summary]');
  const total = card.querySelector<HTMLElement>('[data-github-total]');
  const totalLabel = card.querySelector<HTMLElement>('[data-github-total-label]');
  const activeDays = card.querySelector<HTMLElement>('[data-github-active-days]');
  const activeLabel = card.querySelector<HTMLElement>('[data-github-active-label]');
  const streak = card.querySelector<HTMLElement>('[data-github-streak]');
  const streakLabel = card.querySelector<HTMLElement>('[data-github-streak-label]');
  const rangeBadge = card.querySelector<HTMLElement>('[data-github-range]');
  const wallLabel = card.querySelector<HTMLElement>('[data-github-wall-label]');
  const status = card.querySelector<HTMLElement>('[data-github-status]');
  if (!grid || !summary || !total || !activeDays || !streak || !status) return;

  const wall = createGitHubContributionWall(data, DEFAULT_WALL_WEEKS);
  renderWallCells(grid, monthsRow, wall.cells, wall.weeks, wall.monthLabels, '次贡献');
  grid.setAttribute(
    'aria-label',
    `近 ${wall.weeks} 周 GitHub 贡献板砖墙，共 ${wall.windowActiveDays} 个活跃日`,
  );

  total.textContent = wall.totalCount.toLocaleString('zh-CN');
  if (totalLabel) totalLabel.textContent = '近一年贡献';
  activeDays.textContent = `${wall.windowActiveDays} 天`;
  if (activeLabel) activeLabel.textContent = `近 ${wall.weeks} 周活跃`;
  if (wall.currentStreak > 0) {
    streak.textContent = `${wall.currentStreak} 天`;
    if (streakLabel) streakLabel.textContent = '当前连续';
  } else {
    streak.textContent = `${wall.longestStreak} 天`;
    if (streakLabel) streakLabel.textContent = '最长连续';
  }
  if (rangeBadge) rangeBadge.textContent = '近一年贡献';
  if (wallLabel) wallLabel.textContent = `近 ${wall.weeks} 周贡献板砖墙`;
  status.textContent = cached ? '缓存' : '已同步';
  summary.textContent = `${wall.rangeStart} 至 ${wall.rangeEnd}${cached ? ' · 本地缓存' : ''}`;
  card.dataset.state = 'loaded';
}

function renderFallbackEvents(card: HTMLElement, events: GitHubEvent[]) {
  const grid = card.querySelector<HTMLElement>('[data-github-grid]');
  const monthsRow = card.querySelector<HTMLElement>('[data-github-months]');
  const summary = card.querySelector<HTMLElement>('[data-github-summary]');
  const total = card.querySelector<HTMLElement>('[data-github-total]');
  const totalLabel = card.querySelector<HTMLElement>('[data-github-total-label]');
  const activeDays = card.querySelector<HTMLElement>('[data-github-active-days]');
  const activeLabel = card.querySelector<HTMLElement>('[data-github-active-label]');
  const streak = card.querySelector<HTMLElement>('[data-github-streak]');
  const streakLabel = card.querySelector<HTMLElement>('[data-github-streak-label]');
  const rangeBadge = card.querySelector<HTMLElement>('[data-github-range]');
  const wallLabel = card.querySelector<HTMLElement>('[data-github-wall-label]');
  const status = card.querySelector<HTMLElement>('[data-github-status]');
  if (!grid || !summary || !total || !activeDays || !streak || !status) return;

  const snapshot = createGitHubActivitySnapshot(events);
  const contributionData: GitHubContributionsPayload = {
    total: { lastYear: snapshot.eventCount },
    contributions: snapshot.cells.map(({ date, count, level }) => ({ date, count, level })),
  };
  const wall = createGitHubContributionWall(contributionData, 5);
  renderWallCells(grid, monthsRow, wall.cells, wall.weeks, wall.monthLabels, '条公开事件');
  grid.setAttribute('aria-label', `近 30 天 GitHub 公开事件，共 ${snapshot.eventCountLabel} 条`);

  total.textContent = snapshot.eventCountLabel;
  if (totalLabel) totalLabel.textContent = '近 30 天事件';
  activeDays.textContent = `${snapshot.activeDayCount} 天`;
  if (activeLabel) activeLabel.textContent = '活跃天数';
  streak.textContent = snapshot.latestRepository ?? '—';
  if (streakLabel) streakLabel.textContent = '最近仓库';
  if (rangeBadge) rangeBadge.textContent = '近 30 天公开事件';
  if (wallLabel) wallLabel.textContent = '近 30 天公开事件（降级）';
  status.textContent = '已同步';
  summary.textContent = snapshot.eventCount
    ? `近 30 天 ${snapshot.eventSummary} 条公开事件`
    : '近 30 天暂无公开活动';
  card.dataset.state = 'loaded';
}

export function initGitHubActivity(card: HTMLElement): Cleanup {
  const username = card.dataset.githubUser;
  const summary = card.querySelector<HTMLElement>('[data-github-summary]');
  const status = card.querySelector<HTMLElement>('[data-github-status]');
  if (!username || !summary || !status) return () => undefined;

  const cached = readContributionsCache();
  if (cached) renderContributionWall(card, cached.data, true);
  if (cached && isGitHubCacheFresh(cached.savedAt)) return () => undefined;

  card.dataset.state = 'loading';
  if (!cached) {
    summary.textContent = '正在同步近一年贡献记录…';
    status.textContent = '同步中';
  }

  const controller = new AbortController();
  const contributionsUrl = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`;
  const eventsUrl = `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`;

  fetch(contributionsUrl, { signal: controller.signal })
    .then(async (response) => {
      if (!response.ok) throw new Error(`Contributions API ${response.status}`);
      const data = parseGitHubContributions(await response.json());
      if (!data) throw new Error('Contributions payload is invalid');
      return data;
    })
    .then((data) => {
      writeContributionsCache(data);
      renderContributionWall(card, data);
    })
    .catch(() => {
      if (controller.signal.aborted || cached) return;
      return fetch(eventsUrl, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) throw new Error(`GitHub API ${response.status}`);
          const events = parseGitHubEvents(await response.json());
          if (!events) throw new Error('GitHub API payload is not an array');
          return events;
        })
        .then((events) => {
          renderFallbackEvents(card, events);
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted || cached) return;
          card.dataset.state = 'error';
          summary.textContent = '贡献数据暂不可用，仍可访问 GitHub 主页';
          status.textContent = '未连接';
          console.warn('[home] GitHub contributions unavailable', error);
        });
    });

  return () => controller.abort();
}

export type { GitHubEventsCache };
