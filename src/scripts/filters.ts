/** 同时保留每一个关键词，分类和标签由调用方另行限定。 */
export function keywordMatch(query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  return (text: string) => {
    const normalized = text.toLowerCase();
    return terms.every((term) => normalized.includes(term));
  };
}

export function setFilters(values: Record<string, string>) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  url.hash = '';
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}
