import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { keywordMatch } from '../src/scripts/filters.ts';
const css = readFileSync('src/styles/portfolio.css', 'utf8');
const heart = readFileSync('src/styles/content.css', 'utf8');
const mobile = css.slice(css.indexOf('@media (max-width: 800px)'));
test('desktop homepage shows both collections and dedicated day/night illustrations', () => {
  assert.match(css, /\.picks\s*\{[^}]*grid-template-columns:\s*1\.35fr 1fr/);
  assert.match(css, /\.pair\s*\{[^}]*grid-template-columns:\s*34% 66%/);
  for (const image of ['coast-day', 'coast-night', 'sample-dark', 'sample-light'])
    assert.ok(css.includes(image + '.webp'));
  assert.match(css, /#featured b,\s*#found b\s*\{[^}]*font-size:\s*18px/);
});
test('phone preview prioritizes the product and preserves device screenshot crops', () => {
  assert.match(mobile, /\.pair\s*\{[^}]*display:\s*block;[^}]*aspect-ratio:\s*2;/);
  assert.match(mobile, /\.dusk\s*\{[^}]*display:\s*none/);
  for (const mode of ['light', 'dark'])
    assert.ok(mobile.includes('phone-sample-' + mode + '.webp'));
  assert.match(heart, /#gallery img\[id\^='detail-'\]\s*\{[^}]*object-position:\s*center 56%/);
  assert.match(heart, /\.slides button\s*\{[^}]*min-height:\s*40px/);
});
test('small screens place the lead beside the image and preserve legible titles', () => {
  assert.match(mobile, /\.pick\s*\{[^}]*grid-template-columns:\s*29% 1fr/);
  assert.match(mobile, /#found b\s*\{[^}]*font-size:\s*17px/);
  assert.match(mobile, /#found p\s*\{[^}]*font-size:\s*14px/);
  assert.match(mobile, /\.pick h2\s*\{[^}]*font-size:\s*17px/);
  assert.match(mobile, /#find,\s*#tagChoice\s*\{[^}]*font-size:\s*16px/);
});
test('all search terms must match regardless of case and whitespace', () => {
  assert.ok(keywordMatch('   ')(''));
  const query = keywordMatch(' MySQL  并发 ');
  assert.ok(query('并发 · mysql 8'));
  assert.equal(query('MySQL'), false);
  assert.equal(query('并发'), false);
  assert.ok(keywordMatch('[SQL]')('字面值 [SQL]'));
});

test('knowledge links use the reader root and keep local overrides development-only', async () => {
  const { resolveKnowledgeReader, siteConfig } = await import('../src/config/site.ts');
  assert.deepEqual(resolveKnowledgeReader(), {
    href: siteConfig.knowledgeLibraryUrl,
    local: false,
  });
  assert.equal(resolveKnowledgeReader('off'), undefined);
  assert.equal(resolveKnowledgeReader(' none '), undefined);
  assert.deepEqual(resolveKnowledgeReader('http://127.0.0.1:8766', true), {
    href: 'http://127.0.0.1:8766/',
    local: true,
  });
  for (const address of [
    'http://127.0.0.1:8766',
    'http://example.org',
    'https://user@example.org/',
    'https://example.org/?q=x',
    'https://example.org/#section',
    'https://example.org/map.md',
    'invalid',
  ]) {
    assert.throws(() => resolveKnowledgeReader(address), /ATLAS_KNOWLEDGE_URL/);
  }
});
