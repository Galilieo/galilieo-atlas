import { readdirSync } from 'node:fs';
import { resolveKnowledgeReader, siteConfig } from '../src/config/site.ts';
import { checkGeneratedArticle } from './lib/blog-article-contract.mjs';
import { runGeneratedSiteContract } from './lib/generated-site-contract.mjs';

await runGeneratedSiteContract({
  name: 'Blog directory and reading navigation',
  successMessage: 'Blog directory and reading navigation checks passed.',
  check: ({ readDist, resolveDist }) => {
    const readPage = (...segments) => readDist(...segments);
    const blogPage = readPage('blog', 'index.html');
    const notesPage = readPage('notes', 'index.html');
    const failures = [];

    function tagsWithMarker(html, tagName, marker) {
      const expression = new RegExp(`<${tagName}\\b[^>]*${marker}[^>]*>`, 'g');
      return html.match(expression) ?? [];
    }

    function attribute(markup, name) {
      return markup.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? '';
    }

    function categorySignature(html) {
      return tagsWithMarker(html, 'section', 'data-blog-category-section').map((section) => ({
        id: attribute(section, 'id'),
        count: attribute(section, 'data-category-count'),
      }));
    }

    for (const [name, html] of [
      ['blog', blogPage],
      ['notes', notesPage],
    ]) {
      if (!html.includes('data-blog-directory'))
        failures.push(`${name} must render BlogDirectory.`);
      if (html.includes('data-article-filter') || html.includes('Tag Index')) {
        failures.push(`${name} must not render the legacy Tag filter.`);
      }
      if (html.includes('blog-category-disclosure')) {
        failures.push(`${name} must not duplicate the Category directory on small screens.`);
      }
      if (!html.includes(`href="${siteConfig.url}/blog/"`)) {
        failures.push(`${name} must preserve the /blog/ canonical URL.`);
      }
    }

    const configuredReader = resolveKnowledgeReader(process.env.ATLAS_KNOWLEDGE_URL);
    for (const [name, html] of [
      ['blog', blogPage],
      ['notes', notesPage],
    ]) {
      const entries = tagsWithMarker(html, 'a', 'data-knowledge-link');
      if (entries.length !== (configuredReader ? 1 : 0))
        failures.push(name + ' must honor the knowledge reader setting.');
      for (const entry of entries) {
        if (
          attribute(entry, 'href') !== configuredReader?.href ||
          attribute(entry, 'target') !== '_blank' ||
          !attribute(entry, 'rel').split(/\s+/).includes('noreferrer')
        ) {
          failures.push(
            name + ' must link only to the configured reader root without sending referrer data.',
          );
        }
      }
    }
    const blogCategories = categorySignature(blogPage);
    const notesCategories = categorySignature(notesPage);
    if (blogCategories.length === 0) failures.push('BlogDirectory must render Category sections.');
    if (JSON.stringify(blogCategories) !== JSON.stringify(notesCategories)) {
      failures.push('/blog/ and /notes/ must render identical Category order and counts.');
    }

    const articleDirectories = readdirSync(resolveDist('notes'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

    for (const slug of articleDirectories) {
      const html = readPage('notes', slug, 'index.html');
      failures.push(
        ...checkGeneratedArticle({
          slug,
          html,
          availableRecommendationCount: Math.max(0, articleDirectories.length - 1),
        }),
      );
    }

    // V2 在同一份静态分类清单上检索与排序，不能重复文章或漏掉无脚本入口。
    for (const [name, html] of [
      ['blog', blogPage],
      ['notes', notesPage],
    ]) {
      const links = tagsWithMarker(html, 'a', 'data-blog-entry');
      const targets = new Set(links.map((link) => attribute(link, 'href')));
      if (links.length !== articleDirectories.length || targets.size !== links.length)
        failures.push(name + ' must list each published article exactly once.');
      for (const slug of articleDirectories)
        if (!targets.has(`/notes/${slug}/`)) failures.push(name + ' missing article ' + slug);
      if (
        links.some(
          (link) =>
            !attribute(link, 'data-date') ||
            !attribute(link, 'data-category') ||
            !attribute(link, 'data-article-tags'),
        )
      )
        failures.push(name + ' requires dates, categories and tags for filtering.');
      if (
        tagsWithMarker(html, 'section', 'data-blog-category-section').some((section) =>
          /\bhidden\b/.test(section),
        )
      )
        failures.push(name + ' must keep categories readable without scripts.');
      for (const marker of [
        'id="find"',
        'id="cats"',
        'id="tags"',
        'id="tagChoice"',
        'id="sortBlog"',
        'id="clearAll"',
        'id="blogCount"',
        'id="found"',
      ]) {
        if (!html.includes(marker)) failures.push(name + ' missing directory control ' + marker);
      }
    }
    return failures;
  },
});
