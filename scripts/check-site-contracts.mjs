import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import astroConfig from '../astro.config.mjs';
import { siteConfig } from '../src/config/site.ts';
import { runGeneratedSiteContract } from './lib/generated-site-contract.mjs';

function collectFiles(directory, predicate) {
  const files = [];

  function visit(currentDirectory) {
    for (const entry of readdirSync(currentDirectory, { withFileTypes: true })) {
      const path = join(currentDirectory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (predicate(path)) files.push(path);
    }
  }

  visit(directory);
  return files;
}

function count(markup, marker) {
  return markup.split(marker).length - 1;
}

await runGeneratedSiteContract({
  name: 'Site identity and shell',
  successMessage: 'Site identity and shell checks passed.',
  check: ({ repositoryRoot, distRoot, readRepository, readDist }) => {
    const siteUrl = new URL(siteConfig.url);
    const failures = [];
    const readRepositoryFile = (...segments) => readRepository(...segments);

    if (siteUrl.protocol !== 'https:' || siteUrl.origin !== siteConfig.url) {
      failures.push(
        'siteConfig.url must be an HTTPS origin without a path, query, hash, or trailing slash.',
      );
    }

    if (astroConfig.site !== siteConfig.url) {
      failures.push(`Astro site must reuse siteConfig.url; received ${String(astroConfig.site)}.`);
    }

    const robots = readRepositoryFile('public', 'robots.txt');
    if (!robots.includes(`Sitemap: ${siteConfig.url}/sitemap-index.xml`)) {
      failures.push('robots.txt sitemap must match siteConfig.url.');
    }

    const nginx = readRepositoryFile('nginx.conf.example');
    if (
      !nginx.match(new RegExp(`\\bserver_name\\s+${siteUrl.hostname.replaceAll('.', '\\.')}\\s*;`))
    ) {
      failures.push('nginx.conf.example server_name must match siteConfig.url hostname.');
    }

    const sourceFiles = [
      resolve(repositoryRoot, 'astro.config.mjs'),
      ...collectFiles(resolve(repositoryRoot, 'src'), (path) => /\.(?:astro|ts)$/.test(path)),
      ...collectFiles(resolve(repositoryRoot, 'scripts'), (path) => path.endsWith('.mjs')),
    ];
    const siteConfigPath = resolve(repositoryRoot, 'src', 'config', 'site.ts');
    for (const path of sourceFiles) {
      if (path === siteConfigPath) continue;
      if (readFileSync(path, 'utf8').includes(siteUrl.hostname)) {
        failures.push(
          `${relative(repositoryRoot, path).split(sep).join('/')} must reuse siteConfig.url instead of duplicating the production hostname.`,
        );
      }
    }

    const publicHtmlFiles = collectFiles(distRoot, (path) => path.endsWith('.html'));
    if (publicHtmlFiles.length === 0) failures.push('dist/ must contain generated HTML pages.');

    for (const path of publicHtmlFiles) {
      const page = relative(distRoot, path).split(sep).join('/');
      const html = readFileSync(path, 'utf8');
      const skipIndex = html.indexOf('class="skip-link"');
      const headerIndex = html.indexOf('class="site-header"');
      const mainIndex = html.indexOf('id="main-content"');
      const footerIndex = html.indexOf('class="site-footer"');

      for (const [name, marker] of [
        ['skip link', 'class="skip-link"'],
        ['Site Header', 'class="site-header"'],
        ['main content', 'id="main-content"'],
        ['Site Footer', 'class="site-footer"'],
      ]) {
        const markerCount = count(html, marker);
        if (markerCount !== 1)
          failures.push(`${page} must render exactly one ${name}; received ${markerCount}.`);
      }

      if (!(skipIndex < headerIndex && headerIndex < mainIndex && mainIndex < footerIndex)) {
        failures.push(`${page} must preserve skip link -> Header -> main -> Footer order.`);
      }

      const returnLinks = html.match(/<a\b[^>]*\bdata-page-return(?:\s|=|>)[^>]*>/g) ?? [];
      const isChildPage =
        (page.startsWith('notes/') && page !== 'notes/index.html') ||
        (page.startsWith('projects/') && page !== 'projects/index.html') ||
        page === 'campus/index.html';
      if (returnLinks.length !== (isChildPage ? 1 : 0)) {
        failures.push(`${page} must render ${isChildPage ? 'one' : 'no'} shared page return link.`);
      }
      if (isChildPage && returnLinks.length === 1) {
        const expectedHref =
          page.startsWith('notes/') && page !== 'notes/index.html'
            ? '/notes/'
            : page.startsWith('projects/') && page !== 'projects/index.html'
              ? '/projects/'
              : page === 'campus/index.html'
                ? '/archive/?view=personal#personal-timeline'
                : '/';
        if (!returnLinks[0].includes(`href="${expectedHref}"`)) {
          failures.push(`${page} return link must target ${expectedHref}.`);
        }
      }

      const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
      if (!canonical || new URL(canonical).origin !== siteConfig.url) {
        failures.push(`${page} canonical URL must use siteConfig.url.`);
      }
    }

    for (const path of collectFiles(distRoot, (path) => /\.(?:html|xml|js|json)$/.test(path))) {
      const contents = readFileSync(path, 'utf8');
      if (
        /obsidian-knowledge|obsidian:\/\/|\.obsidian\/|private_reader\.py|127\.0\.0\.1:8766/i.test(
          contents,
        )
      ) {
        failures.push(
          `${relative(distRoot, path)} contains a private knowledge source or local reader reference.`,
        );
      }
      if (path.endsWith('.xml') && contents.includes(siteConfig.knowledgeLibraryUrl)) {
        failures.push('The private reader must stay outside RSS and sitemap.');
      }
    }
    // Check the minified artifact: a trailing WebKit declaration can make
    // Lightning CSS discard the standard property while dev still looks correct.
    const generatedCss = collectFiles(distRoot, (path) => path.endsWith('.css'))
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n');
    const standardBackdrops = generatedCss.match(/(?<![\w-])backdrop-filter\s*:/g) ?? [];
    const webkitBackdrops = generatedCss.match(/-webkit-backdrop-filter\s*:/g) ?? [];
    if (standardBackdrops.length === 0 || standardBackdrops.length < webkitBackdrops.length) {
      failures.push(
        'Generated CSS must preserve standard backdrop-filter declarations alongside WebKit fallbacks.',
      );
    }

    const archive = readDist('archive', 'index.html');
    for (const marker of [
      'data-archive-panel="blog"',
      'data-archive-panel="personal"',
      'id="months"',
      'id="years"',
      'id="train"',
      'id="category"',
      'id="query"',
      'id="order"',
      'data-story="heart-island"',
      'data-period=',
      'id="personal-timeline"',
    ]) {
      if (!archive.includes(marker)) failures.push(`Archive must render ${marker}.`);
    }
    const heart = readDist('projects', 'heart-island', 'index.html');
    for (const view of ['sample', 'detail', 'art']) {
      if (count(heart, `data-slide="${view}"`) !== 2 || count(heart, `data-view="${view}"`) !== 1)
        failures.push('Missing theme or selector for ' + view);
    }
    if (
      !heart.includes('id="save-flow"') ||
      !heart.includes('本地单并发测试') ||
      !heart.includes('id="zoom"')
    )
      failures.push('Heart Island must retain the local test context, demo and gallery.');
    const resume = readDist('about', 'resume', 'index.html');
    if (!resume.includes('id="printCV"') || !resume.includes('mailto:' + siteConfig.email))
      failures.push('Missing printable résumé or contact.');
    for (const html of [archive, heart, resume, readDist('index.html')]) {
      for (const marker of [
        '跨年示例',
        '心屿支持多轮对话了',
        '作品集原型',
        '/sketches/',
        'docs/assets/',
        'island-reference-no-heart',
      ])
        if (html.includes(marker)) failures.push('Unexpected prototype content: ' + marker);
    }

    for (const [name, content] of [
      ['RSS', readDist('rss.xml')],
      ['sitemap', readDist('sitemap-0.xml')],
    ]) {
      if (!content.includes(siteConfig.url)) failures.push(`${name} must use siteConfig.url.`);
    }

    return failures;
  },
});
