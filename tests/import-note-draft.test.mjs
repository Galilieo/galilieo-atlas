import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { importDraft } from '../scripts/import-note-draft.mjs';
import { parseFrontmatter } from '../scripts/lib/blog-frontmatter.mjs';
test('reviewed handoff only creates new, unpublished Markdown drafts', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'atlas-draft-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const input = {
    slug: 'demo',
    title: '例子',
    category: '工程',
    description: '摘要',
    tags: ['演示'],
    body: '## 示例\n\n内容',
  };
  const path = importDraft(input, dir);
  const data = parseFrontmatter(readFileSync(path, 'utf8'));
  assert.equal(data.draft, true);
  assert.equal(data.featured, false);
  assert.equal(data.publishedAt, undefined);
  assert.equal(data.order, 0);
  assert.throws(() => importDraft(input, dir), /EEXIST/);
  writeFileSync(join(dir, 'taken.mdx'), '');
  assert.throws(() => importDraft({ ...input, slug: 'taken' }, dir), /MDX/);
  for (const bad of [
    { slug: '../leak' },
    { draft: false },
    { title: 'a\n---\n' },
    { body: '[[私有]]' },
    { body: '![](https://example.org/a)' },
    { body: '[附件](../private.pdf)' },
    { body: '<script>bad</script>' },
    { tags: [] },
  ]) {
    assert.throws(() => importDraft({ ...input, slug: 'other', ...bad }, dir));
  }
});
