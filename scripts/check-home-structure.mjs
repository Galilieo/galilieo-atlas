import { readdirSync } from 'node:fs';
import { siteConfig } from '../src/config/site.ts';
import { runGeneratedSiteContract } from './lib/generated-site-contract.mjs';

await runGeneratedSiteContract({
  name: 'Homepage identity',
  successMessage: 'Homepage identity checks passed.',
  check: ({ readDist, resolveDist }) => {
    const homepage = readDist('index.html');
    const generatedPages = [
      ['index.html'],
      ['blog', 'index.html'],
      ['archive', 'index.html'],
      ['about', 'index.html'],
      ['notes', 'index.html'],
    ].map((segments) => readDist(...segments));
    const blogPage = generatedPages[1];
    const notesPage = generatedPages[4];
    const generatedCss = readdirSync(resolveDist('_astro'))
      .filter((file) => file.endsWith('.css'))
      .map((file) => readDist('_astro', file))
      .join('\n');

    const failures = [];
    const requiredSections = [
      'id="profile"',
      'id="home-status"',
      'id="projects"',
      'id="blog"',
      'data-github-activity',
    ];
    const forbiddenHomepageMarkers = [
      '<details class="home-live"',
      'data-home-carousel',
      'island-reference-no-heart',
      'demo-background-placeholder',
      'id="quick-status"',
      'id="archive-preview"',
      'id="about"',
      'class="hero-visual',
      '查看项目 <span',
      '阅读博客 <span',
      'home-carousel__open-cue',
      'Listening shelf · reserved',
      '音乐卡片预留',
      '曲目与来源尚未确定',
      '天气尚未接入',
    ];

    if (!homepage.includes(siteConfig.name)) {
      failures.push(`Homepage must render the ${siteConfig.name} brand.`);
    }
    if (generatedPages.some((html) => html.includes('Davis Leo'))) {
      failures.push('Generated public pages must not contain Davis Leo.');
    }
    if (!/\.skip-link\{[^}]*transform:translateY\(-160%\)/.test(generatedCss)) {
      failures.push('Generated CSS must keep the skip link outside the viewport by default.');
    }
    if (!/\.skip-link:focus-visible\{[^}]*transform:translateY\(0\)/.test(generatedCss)) {
      failures.push('Generated CSS must reveal the skip link on keyboard focus.');
    }
    if (!/html:not\(\.js\) \.reveal\{[^}]*opacity:1[^}]*transform:none/.test(generatedCss)) {
      failures.push('Generated CSS must keep reveal content visible without JavaScript.');
    }

    for (const marker of forbiddenHomepageMarkers) {
      if (homepage.includes(marker)) {
        failures.push(`Homepage must not contain legacy marker ${marker}.`);
      }
    }

    for (const marker of [
      'class="coast"',
      'class="firstwork"',
      'class="tinyUI"',
      'id="featured"',
      'data-site-time',
      'data-github-activity',
      'data-github-total',
      'data-github-active-days',
      'data-github-streak',
      'data-github-status',
      'data-home-environment',
      'data-home-weather',
      'data-global-music',
      'data-music-mode-toggle',
      'data-music-mode-label',
      'data-back-to-top',
      'https://music.163.com/#/playlist?id=18145116776',
      'href="/projects/"',
      'href="/blog/"',
    ]) {
      if (!homepage.includes(marker)) failures.push(`Homepage must render ${marker}.`);
    }
    if ((homepage.match(/data-music-mode-toggle/g) ?? []).length < 1) {
      failures.push('Global music panel must render a playback mode control.');
    }

    if (
      !homepage.includes('data-home-time-label>本地时间</span>') ||
      (homepage.match(/\bdata-site-time(?:=|\s|>)/g) ?? []).length !== 1
    ) {
      failures.push('Keep one timezone-neutral local clock in the live panel.');
    }
    const picks = [...homepage.matchAll(/<a href="(\/notes\/[^"]+)" data-blog-entry/g)].map(
      (match) => match[1],
    );
    if (picks.length !== 3 || new Set(picks).size !== 3)
      failures.push('Homepage must show three distinct featured posts.');
    for (const link of picks)
      if (![blogPage, notesPage].every((page) => page.includes(`href="${link}" data-blog-entry`)))
        failures.push('Featured link missing from writing directory: ' + link);
    for (const link of [
      '/projects/heart-island/',
      '/projects/jobpilot/',
      '/projects/ai-chat-app/',
    ]) {
      if (!homepage.includes('href="' + link + '"')) failures.push('Homepage must link to ' + link);
    }
    if (!generatedCss.includes('coast-day') || !generatedCss.includes('coast-night'))
      failures.push('Homepage needs both coast themes.');
    if (
      generatedPages.some(
        (page) => !page.includes('href="/about/resume/"') || !page.includes('class="headlinks"'),
      )
    )
      failures.push('All pages need shared navigation and résumé access.');
    if (!homepage.includes('近一年贡献')) {
      failures.push('Homepage GitHub contribution wall must label its range as 近一年贡献.');
    }

    const audioCount = (homepage.match(/<audio\b/g) ?? []).length;
    if (audioCount !== 1) {
      failures.push(
        `Homepage must render exactly one global audio element; received ${audioCount}.`,
      );
    }

    const profileMarkup =
      homepage.match(/<section class="welcome"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';
    for (const target of [siteConfig.github, `mailto:${siteConfig.email}`, '/about/']) {
      if (!profileMarkup.includes(`href="${target}"`)) failures.push('Profile missing ' + target);
    }
    if (!profileMarkup.match(/<h1>[\s\S]*?<\/h1>/)?.[0].includes(siteConfig.author.name))
      failures.push('Homepage must introduce the author.');
    if (!generatedPages[3].includes(`mailto:${siteConfig.qqEmail}`))
      failures.push('About page missing secondary email.');
    let previousIndex = -1;
    for (const marker of requiredSections) {
      const index = homepage.indexOf(marker);
      if (index === -1) failures.push(`Homepage is missing ${marker}.`);
      if (index !== -1 && index <= previousIndex) {
        failures.push(`Homepage section order is wrong at ${marker}.`);
      }
      if (index !== -1) previousIndex = index;
    }

    return failures;
  },
});
