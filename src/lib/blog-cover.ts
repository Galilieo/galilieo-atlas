import type { ImageMetadata } from 'astro';
import type { CollectionEntry } from 'astro:content';
import alleyCover from '../assets/images/covers/scene-alley.webp';
import autumnkimonoCover from '../assets/images/covers/scene-autumnkimono.webp';
import balconyCover from '../assets/images/covers/scene-balcony.webp';
import biolumCover from '../assets/images/covers/scene-biolum.webp';
import bloomCover from '../assets/images/covers/scene-bloom.webp';
import causticCover from '../assets/images/covers/scene-caustic.webp';
import crescentCover from '../assets/images/covers/scene-crescent.webp';
import crossingCover from '../assets/images/covers/scene-crossing.webp';
import deepblueCover from '../assets/images/covers/scene-deepblue.webp';
import eclipseCover from '../assets/images/covers/scene-eclipse.webp';
import fujigateCover from '../assets/images/covers/scene-fujigate.webp';
import highlandCover from '../assets/images/covers/scene-highland.webp';
import jellyfishCover from '../assets/images/covers/scene-jellyfish.webp';
import meteorCover from '../assets/images/covers/scene-meteor.webp';
import mikoshrineCover from '../assets/images/covers/scene-mikoshrine.webp';
import miku01Cover from '../assets/images/covers/scene-miku01.webp';
import miku02Cover from '../assets/images/covers/scene-miku02.webp';
import miku03Cover from '../assets/images/covers/scene-miku03.webp';
import miku06Cover from '../assets/images/covers/scene-miku06.webp';
import miku07Cover from '../assets/images/covers/scene-miku07.webp';
import miku08Cover from '../assets/images/covers/scene-miku08.webp';
import miku09Cover from '../assets/images/covers/scene-miku09.webp';
import miku10Cover from '../assets/images/covers/scene-miku10.webp';
import miku11Cover from '../assets/images/covers/scene-miku11.webp';
import miku12Cover from '../assets/images/covers/scene-miku12.webp';
import miku13Cover from '../assets/images/covers/scene-miku13.webp';
import miku14Cover from '../assets/images/covers/scene-miku14.webp';
import miku15Cover from '../assets/images/covers/scene-miku15.webp';
import moonorbCover from '../assets/images/covers/scene-moonorb.webp';
import moonviewCover from '../assets/images/covers/scene-moonview.webp';
import neonbusCover from '../assets/images/covers/scene-neonbus.webp';
import nightcatCover from '../assets/images/covers/scene-nightcat.webp';
import orbitCover from '../assets/images/covers/scene-orbit.webp';
import pavilionCover from '../assets/images/covers/scene-pavilion.webp';
import rainwindowCover from '../assets/images/covers/scene-rainwindow.webp';
import reefCover from '../assets/images/covers/scene-reef.webp';
import roofcatCover from '../assets/images/covers/scene-roofcat.webp';
import sakurarainCover from '../assets/images/covers/scene-sakurarain.webp';
import seashoreCover from '../assets/images/covers/scene-seashore.webp';
import shrineCover from '../assets/images/covers/scene-shrine.webp';
import skylineCover from '../assets/images/covers/scene-skyline.webp';
import skywhaleCover from '../assets/images/covers/scene-skywhale.webp';
import snowmikuCover from '../assets/images/covers/scene-snowmiku.webp';
import stardustCover from '../assets/images/covers/scene-stardust.webp';
import sunsetbayCover from '../assets/images/covers/scene-sunsetbay.webp';
import turbineCover from '../assets/images/covers/scene-turbine.webp';
import twilightCover from '../assets/images/covers/scene-twilight.webp';
import windowCover from '../assets/images/covers/scene-window.webp';

export interface BlogCoverArtwork {
  image: ImageMetadata;
  key: string;
  position: string;
}

const blogCoverLibrary: BlogCoverArtwork[] = [
  { image: alleyCover, key: 'alley', position: 'center 42%' },
  { image: bloomCover, key: 'bloom', position: 'center 45%' },
  { image: orbitCover, key: 'orbit', position: 'center' },
  { image: windowCover, key: 'window', position: 'center 40%' },
  { image: balconyCover, key: 'balcony', position: 'center 42%' },
  { image: eclipseCover, key: 'eclipse', position: 'center 35%' },
  { image: twilightCover, key: 'twilight', position: 'center 45%' },
  { image: snowmikuCover, key: 'snowmiku', position: 'center 32%' },
  { image: turbineCover, key: 'turbine', position: 'center 30%' },
  { image: causticCover, key: 'caustic', position: 'center 32%' },
  { image: shrineCover, key: 'shrine', position: 'center 55%' },
  { image: skylineCover, key: 'skyline', position: 'center 35%' },
  { image: stardustCover, key: 'stardust', position: 'center 30%' },
  { image: reefCover, key: 'reef', position: 'center 42%' },
  { image: moonorbCover, key: 'moonorb', position: 'center 38%' },
  { image: jellyfishCover, key: 'jellyfish', position: 'center 38%' },
  { image: meteorCover, key: 'meteor', position: 'center 40%' },
  { image: rainwindowCover, key: 'rainwindow', position: 'center 42%' },
  { image: sunsetbayCover, key: 'sunsetbay', position: 'center 48%' },
  { image: crescentCover, key: 'crescent', position: 'center 45%' },
  { image: sakurarainCover, key: 'sakurarain', position: 'center 45%' },
  { image: deepblueCover, key: 'deepblue', position: 'center 38%' },
  { image: biolumCover, key: 'biolum', position: 'center 52%' },
  { image: skywhaleCover, key: 'skywhale', position: 'center 45%' },
  { image: neonbusCover, key: 'neonbus', position: 'center 35%' },
  { image: miku01Cover, key: 'miku01', position: 'center 30%' },
  { image: miku02Cover, key: 'miku02', position: 'center 45%' },
  { image: miku03Cover, key: 'miku03', position: 'center 45%' },
  { image: miku06Cover, key: 'miku06', position: 'center 62%' },
  { image: miku07Cover, key: 'miku07', position: 'center 32%' },
  { image: miku08Cover, key: 'miku08', position: 'center 32%' },
  { image: miku09Cover, key: 'miku09', position: 'center 22%' },
  { image: miku10Cover, key: 'miku10', position: 'center 38%' },
  { image: miku11Cover, key: 'miku11', position: 'center 45%' },
  { image: miku12Cover, key: 'miku12', position: 'center 45%' },
  { image: miku13Cover, key: 'miku13', position: 'center 22%' },
  { image: miku14Cover, key: 'miku14', position: 'center 32%' },
  { image: miku15Cover, key: 'miku15', position: 'center 26%' },
  { image: fujigateCover, key: 'fujigate', position: 'center 45%' },
  { image: roofcatCover, key: 'roofcat', position: 'center 35%' },
  { image: seashoreCover, key: 'seashore', position: 'center 45%' },
  { image: mikoshrineCover, key: 'mikoshrine', position: 'center 40%' },
  { image: pavilionCover, key: 'pavilion', position: 'center 42%' },
  { image: crossingCover, key: 'crossing', position: 'center 55%' },
  { image: nightcatCover, key: 'nightcat', position: 'center 45%' },
  { image: highlandCover, key: 'highland', position: 'center 42%' },
  { image: moonviewCover, key: 'moonview', position: 'center 55%' },
  { image: autumnkimonoCover, key: 'autumnkimono', position: 'center 35%' },
];

function stableIndex(value: string, length: number): number {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % length;
}

export function getBlogCover(article: CollectionEntry<'blog'>): BlogCoverArtwork {
  if (article.data.cover) {
    return { image: article.data.cover, key: 'custom', position: 'center' };
  }
  return blogCoverLibrary[stableIndex(article.id, blogCoverLibrary.length)];
}

export function createBlogCoverMap(
  articles: CollectionEntry<'blog'>[],
): Map<string, BlogCoverArtwork> {
  const ordered = [...articles].sort(
    (articleA, articleB) =>
      Number(Boolean(articleB.data.featured)) - Number(Boolean(articleA.data.featured)) ||
      (articleB.data.publishedAt ?? '').localeCompare(articleA.data.publishedAt ?? '') ||
      articleA.id.localeCompare(articleB.id),
  );
  const covers = new Map<string, BlogCoverArtwork>();
  let previousLibraryKey = '';

  for (const article of ordered) {
    let artwork = getBlogCover(article);
    if (artwork.key !== 'custom' && artwork.key === previousLibraryKey) {
      const currentIndex = blogCoverLibrary.findIndex((candidate) => candidate.key === artwork.key);
      artwork = blogCoverLibrary[(currentIndex + 1) % blogCoverLibrary.length];
    }
    covers.set(article.id, artwork);
    previousLibraryKey = artwork.key === 'custom' ? '' : artwork.key;
  }

  return covers;
}
