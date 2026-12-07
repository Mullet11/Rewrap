import type { Award, AwardId, Stats } from './types.ts';

/** Batas rata-rata pesan per hari untuk kalimat tambahan di slide total (rencana bagian 8). */
export const BUSY_AVERAGE = 100;
export const CALM_AVERAGE = 20;

export type Mood = 'busy' | 'steady' | 'calm';

export function averageMood(averagePerDay: number): Mood {
  if (averagePerDay > BUSY_AVERAGE) return 'busy';
  if (averagePerDay >= CALM_AVERAGE) return 'steady';
  return 'calm';
}

export type Slide =
  | { kind: 'opening' }
  | { kind: 'total' }
  | { kind: 'top-members' }
  | { kind: 'busiest-time' }
  | { kind: 'busiest-date' }
  | { kind: 'favorites' }
  | { kind: 'award'; award: Award }
  | { kind: 'closing' };

/** Urutan award di story, sama dengan urutan slide 7 sampai 12 di rencana. */
export const AWARD_ORDER: readonly AwardId[] = [
  'raja-media',
  'begadang',
  'pembuka-obrolan',
  'paling-wkwk',
  'tukang-hapus',
  'paling-lama-membalas',
];

/** Susun slide dari Stats. Slide tanpa isi (award tanpa pemenang, tanpa kata/emoji) dilewati. */
export function buildSlides(stats: Stats): Slide[] {
  const slides: Slide[] = [
    { kind: 'opening' },
    { kind: 'total' },
    { kind: 'top-members' },
    { kind: 'busiest-time' },
    { kind: 'busiest-date' },
  ];
  if (stats.topWord || stats.topEmoji) slides.push({ kind: 'favorites' });
  for (const id of AWARD_ORDER) {
    const award = stats.awards.find((a) => a.id === id);
    if (award) slides.push({ kind: 'award', award });
  }
  slides.push({ kind: 'closing' });
  return slides;
}
