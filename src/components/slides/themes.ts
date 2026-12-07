import type { AwardId } from '../../core/types.ts';
import type { Slide } from '../../core/slides.ts';

export interface SlideTheme {
  background: string;
  /** Warna teks. Dipilih per latar supaya kontrasnya tinggi. */
  tone: 'ink' | 'lilac';
}

const UV = '#3d1fe0';
const UV_DEEP = '#2a12b0';
const LILAC = '#e9e4ff';
const HAZE = '#b8aeff';
const SUN = '#ffe04a';
const GUM = '#ff5ca8';
const INK = '#140a33';
const TANGERINE = '#ff8a3d';
const LAGOON = '#0a8f86';
const MINT = '#a8f0c6';

const gradient = (from: string, to: string): string =>
  `linear-gradient(165deg, ${from} 0%, ${to} 100%)`;

const BASE: Record<Exclude<Slide['kind'], 'award'>, SlideTheme> = {
  opening: { background: gradient(UV, GUM), tone: 'lilac' },
  total: { background: gradient(SUN, TANGERINE), tone: 'ink' },
  'top-members': { background: gradient(LAGOON, UV), tone: 'lilac' },
  'busiest-time': { background: gradient(INK, UV_DEEP), tone: 'lilac' },
  'busiest-date': { background: gradient(GUM, TANGERINE), tone: 'ink' },
  favorites: { background: gradient(LILAC, HAZE), tone: 'ink' },
  closing: { background: gradient(UV, GUM), tone: 'lilac' },
};

const AWARDS: Record<AwardId, SlideTheme> = {
  'raja-media': { background: gradient(LAGOON, UV_DEEP), tone: 'lilac' },
  begadang: { background: gradient(INK, UV_DEEP), tone: 'lilac' },
  'pembuka-obrolan': { background: gradient(SUN, MINT), tone: 'ink' },
  'paling-wkwk': { background: gradient(GUM, SUN), tone: 'ink' },
  'tukang-hapus': { background: gradient(INK, GUM), tone: 'lilac' },
  'paling-lama-membalas': { background: gradient(HAZE, UV), tone: 'ink' },
};

export function themeFor(slide: Slide): SlideTheme {
  return slide.kind === 'award' ? AWARDS[slide.award.id] : BASE[slide.kind];
}
