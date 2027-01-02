import { keywordMatch, setFilters } from './filters';

export function initArchiveFilters(root: HTMLElement, signal: AbortSignal) {
  const params = new URLSearchParams(location.search);
  const query = root.querySelector<HTMLInputElement>('#query')!;
  const year = root.querySelector<HTMLSelectElement>('#year')!;
  const category = root.querySelector<HTMLSelectElement>('#category')!;
  const order = root.querySelector<HTMLSelectElement>('#order')!;
  const reset = root.querySelector<HTMLButtonElement>('#reset')!;
  const list = root.querySelector<HTMLElement>('#list')!;
  const months = [...root.querySelectorAll<HTMLButtonElement>('[data-month]')];
  const groups = [...list.querySelectorAll<HTMLDetailsElement>('details')].map((group) => ({
    group,
    period: group.dataset.period!,
    posts: [...group.querySelectorAll<HTMLAnchorElement>('.post')],
  }));
  query.value = params.get('q') || '';
  year.value = params.get('year') || '';
  category.value = params.get('category') || '';
  if (year.selectedIndex < 0 || year.hidden) year.value = '';
  if (category.selectedIndex < 0) category.value = '';
  order.value = params.get('sort') === 'asc' ? 'asc' : 'desc';
  let month = params.get('month') || '';
  if (!groups.some((g) => g.period === month && month.startsWith(year.value))) month = '';
  const render = (save = true) => {
    const matches = keywordMatch(query.value);
    const asc = order.value === 'asc';
    let total = 0;
    const scope = groups.filter((g) => g.period.startsWith(year.value)).flatMap((g) => g.posts);
    const categories = new Set(scope.map((a) => a.dataset.category));
    const counts = new Map<string, number>();
    for (const { group, period, posts } of asc ? [...groups].reverse() : groups) {
      let count = 0;
      for (const post of asc ? [...posts].reverse() : posts) {
        post.hidden = !(
          period.startsWith(year.value) &&
          (!category.value || category.value === post.dataset.category) &&
          matches(post.querySelector('span')!.textContent + ' ' + post.title)
        );
        if (!post.hidden) count++;
        group.append(post);
      }
      group.hidden = !count || (!!month && period !== month);
      group.querySelector('summary small')!.textContent = count + ' 篇';
      group.open = true;
      counts.set(period, count);
      total += count;
      list.append(group);
    }
    for (const b of months) {
      const key = b.dataset.month!;
      b.hidden = !!key && !key.startsWith(year.value);
      b.setAttribute('aria-pressed', String(key === month));
      b.querySelector('b')!.textContent = String(key ? counts.get(key) : total);
    }
    const visible = month ? (counts.get(month) ?? 0) : total;
    root.querySelector('#range')!.textContent =
      year.value || (year.options.length === 2 ? year.options[1].value : '历年');
    root.querySelector('#overview')!.textContent =
      `${scope.length} 篇文章 · ${categories.size} 个分类`;
    root.querySelector('#total')!.textContent = visible + ' 篇';
    root.querySelector<HTMLElement>('#no-matches')!.hidden = visible > 0;
    reset.hidden = !(year.value || category.value || query.value || month || asc);
    if (save)
      setFilters({
        view: 'blog',
        q: query.value,
        year: year.value,
        category: category.value,
        month,
        sort: asc ? 'asc' : '',
      });
  };
  for (const elem of [query, category, order, year])
    elem.addEventListener(
      elem === query ? 'input' : 'change',
      () => {
        if (elem === year) month = '';
        render();
      },
      { signal },
    );
  for (const b of months)
    b.addEventListener(
      'click',
      () => {
        month = b.dataset.month!;
        render();
        if (list.getBoundingClientRect().top < 0) list.scrollIntoView();
      },
      { signal },
    );
  reset.addEventListener(
    'click',
    () => {
      year.value = category.value = query.value = month = '';
      order.value = 'desc';
      render();
      query.focus();
    },
    { signal },
  );
  render(false);
}
