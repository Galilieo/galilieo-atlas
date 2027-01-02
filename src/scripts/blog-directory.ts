import type { Cleanup } from './theme';
import { keywordMatch, setFilters } from './filters';

export function initBlogDirectory(): Cleanup {
  const root = document.querySelector<HTMLElement>('[data-blog-directory]');
  if (!root) return () => {};
  const controller = new AbortController();
  const { signal } = controller;
  const find = root.querySelector<HTMLInputElement>('#find')!;
  const cats = root.querySelector<HTMLButtonElement>('#cats')!;
  const tags = root.querySelector<HTMLButtonElement>('#tags')!;
  const select = root.querySelector<HTMLSelectElement>('#tagChoice')!;
  const sort = root.querySelector<HTMLButtonElement>('#sortBlog')!;
  const choices = [...root.querySelectorAll<HTMLButtonElement>('[data-choice]')];
  const pick = root.querySelector<HTMLAnchorElement>('.pick');
  const heading = root.querySelector<HTMLElement>('#result')!;
  const count = root.querySelector<HTMLElement>('#blogCount')!;
  const found = root.querySelector<HTMLElement>('#found')!;
  const empty = root.querySelector<HTMLElement>('#empty')!;
  const clear = empty.querySelector('button')!;
  // 复用静态分类中的链接。只移动已有节点，保留无脚本时唯一的文章清单。
  const entries = [...found.querySelectorAll<HTMLAnchorElement>('[data-blog-entry]')]
    .map((link) => {
      const labels = JSON.parse(link.dataset.articleTags!) as string[];
      const category = link.dataset.category!;
      return { link, labels, category, text: [category, link.textContent, ...labels].join(' ') };
    })
    .sort(
      (a, b) =>
        b.link.dataset.date!.localeCompare(a.link.dataset.date!) ||
        a.link.pathname.localeCompare(b.link.pathname),
    );
  const params = new URLSearchParams(location.search);
  find.value = params.get('q') || '';
  let byTag = params.has('tag') || params.get('mode') === 'tags';
  let choice = params.get(byTag ? 'tag' : 'category') || '';
  let oldest = params.get('sort') === 'asc';
  if (location.hash.startsWith('#category-')) {
    choice =
      choices.find((b) => encodeURI('#' + b.dataset.categoryId) === location.hash)?.dataset
        .choice || '';
    byTag = false;
  }
  if (!choices.some((b) => b.dataset.choice === choice && b.hasAttribute('data-tag') === byTag))
    choice = '';
  const render = (save = true) => {
    const matches = keywordMatch(find.value);
    const filtered = entries.filter((item) => matches(item.text));
    const counts = new Map<string, number>([['', filtered.length]]);
    for (const item of filtered) {
      for (const label of byTag ? item.labels : [item.category])
        counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    for (const button of choices) {
      const value = button.dataset.choice!;
      const n = counts.get(value) ?? 0;
      button.hidden =
        !!value && (button.hasAttribute('data-tag') !== byTag || (!n && value !== choice));
      button.setAttribute('aria-pressed', String(!button.hidden && value === choice));
      button.querySelector('small')!.textContent = String(n);
    }
    if (byTag) {
      for (const option of select.options) {
        const n = counts.get(option.value) ?? 0;
        option.hidden = !n && !!option.value && choice !== option.value;
        option.text = option.value ? `${option.value} · ${n} 篇` : `全部标签（${counts.size - 1}）`;
      }
      select.value = choice;
    }
    tags.setAttribute('aria-pressed', String(byTag));
    cats.setAttribute('aria-pressed', String(!byTag));
    const results = filtered.filter(
      (item) => !choice || (byTag ? item.labels.includes(choice) : item.category === choice),
    );
    const showPick = !!pick && !choice && !find.value.trim() && !oldest;
    if (pick) pick.hidden = !showPick;
    if (oldest) results.reverse();
    const visible = results.filter((item) => !showPick || item.link.pathname !== pick?.pathname);
    found.replaceChildren(...visible.map((item) => item.link));
    count.textContent = `${choice || '全部文章'}，共 ${results.length} 篇`;
    heading.textContent = choice
      ? (byTag ? '标签 · ' : '') + choice
      : find.value.trim()
        ? '搜索结果'
        : oldest
          ? '全部文章'
          : '最新文章';
    sort.textContent = oldest ? '最早在前 ↑' : '最新在前 ↓';
    empty.hidden = results.length > 0 || !entries.length;
    if (!empty.hidden) {
      empty.querySelector('p')!.textContent =
        (choice ? `「${choice}」中` : '') + '没有匹配的文章。';
      clear.textContent = filtered.length
        ? `在全部文章中查看 ${filtered.length} 篇匹配 →`
        : '清空搜索';
    }
    if (save)
      setFilters({
        q: find.value,
        category: byTag ? '' : choice,
        tag: byTag ? choice : '',
        mode: byTag && !choice ? 'tags' : '',
        sort: oldest ? 'asc' : '',
      });
  };
  find.addEventListener('input', () => render(), { signal });
  choices.forEach((button) =>
    button.addEventListener(
      'click',
      () => {
        choice = button.dataset.choice!;
        render();
      },
      { signal },
    ),
  );
  for (const toggle of [cats, tags])
    toggle.addEventListener(
      'click',
      () => {
        if (byTag === (toggle === tags)) return;
        byTag = toggle === tags;
        choice = '';
        render();
      },
      { signal },
    );
  select.addEventListener(
    'change',
    () => {
      choice = select.value;
      render();
    },
    { signal },
  );
  sort.addEventListener(
    'click',
    () => {
      oldest = !oldest;
      render();
    },
    { signal },
  );
  clear.addEventListener(
    'click',
    () => {
      const matches = keywordMatch(find.value);
      if (entries.some((item) => matches(item.text))) choice = '';
      else find.value = '';
      render();
      find.focus();
    },
    { signal },
  );
  render(false);
  return () => controller.abort();
}
