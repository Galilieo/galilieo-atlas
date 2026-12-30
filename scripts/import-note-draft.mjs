/** Receives only one reviewed, rewritten JSON article. Never reads the vault. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  listBlogFiles,
  nextOrder,
  parseFrontmatter,
  serializeFrontmatter,
  validateBlogFrontmatter,
  validateSlug,
} from './lib/blog-frontmatter.mjs';

export function importDraft(input, directory) {
  const fields = ['slug', 'title', 'description', 'category', 'tags', 'body'];
  if (
    !input ||
    Object.keys(input).length !== fields.length ||
    fields.some((k) => !Object.hasOwn(input, k))
  ) {
    throw new Error('只接收 slug、title、description、category、tags、body');
  }
  const { slug, title, description, category, tags, body } = input;
  if (
    validateSlug(slug) ||
    !Array.isArray(tags) ||
    [title, description, category, ...tags].some(
      (t) => typeof t !== 'string' || !t.trim() || /[\r\n\u0085\u2028\u2029]/u.test(t),
    ) ||
    typeof body !== 'string' ||
    !body.trim()
  )
    throw new Error('草稿字段或路径无效');
  const text = [title, description, category, ...tags, body].join('\n');
  if (
    /\[\[|obsidian:|file:\/\/|\/(Users|home|private)\/|obsidian-knowledge|!\[|<\/?[a-z!]|\]\((?!https:\/\/)|^---\s*$/im.test(
      text,
    )
  ) {
    throw new Error('请先清除私库引用、附件、HTML、相对链接或原始元数据');
  }
  const output = join(directory, slug + '.md');
  if (existsSync(join(directory, slug + '.mdx'))) throw new Error('该路径已有 MDX');
  const orders = listBlogFiles(directory).map(
    (file) => parseFrontmatter(readFileSync(file.path, 'utf8')).order,
  );
  const draft = {
    title,
    description,
    category,
    tags,
    body,
    draft: true,
    featured: false,
    order: nextOrder(orders),
    homepageState: '草稿',
  };
  const raw = serializeFrontmatter(draft);
  if (validateBlogFrontmatter(parseFrontmatter(raw)).length)
    throw new Error('草稿不满足博客字段要求');
  writeFileSync(output, raw, { flag: 'wx' });
  return output;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 3 || process.argv[2] !== '--reviewed') {
    throw new Error(
      '只可在作者同意这份文本进入 Atlas 仓库后使用 --reviewed，从标准输入读取单篇 JSON',
    );
  }
  const article = JSON.parse(readFileSync(0, 'utf8'));
  console.log(
    importDraft(article, fileURLToPath(new URL('../src/content/blog/', import.meta.url))),
  );
}
