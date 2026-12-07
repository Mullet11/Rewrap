import { describe, expect, it } from 'vitest';
import { averageMood, buildSlides } from '../src/core/slides.ts';
import { computeStats } from '../src/core/stats.ts';
import type { Award, Stats } from '../src/core/types.ts';
import { at, MINUTE, msg } from './helpers.ts';

function baseStats(overrides: Partial<Stats> = {}): Stats {
  const stats = computeStats([
    msg(at('2025-12-01 08:00'), 'Albin', 'text', 'kopi'),
    msg(at('2025-12-01 08:01'), 'Budi', 'text', 'teh ' + String.fromCodePoint(0x1f602)),
    msg(at('2025-12-01 08:02'), 'Citra', 'text', 'susu'),
  ]);
  if (!stats) throw new Error('stats null');
  return { ...stats, ...overrides };
}

const kinds = (stats: Stats): string[] =>
  buildSlides(stats).map((s) => (s.kind === 'award' ? s.award.id : s.kind));

describe('buildSlides', () => {
  it('tanpa award: slide umum saja, pembuka di awal dan penutup di akhir', () => {
    expect(kinds(baseStats())).toEqual([
      'opening',
      'total',
      'top-members',
      'busiest-time',
      'busiest-date',
      'favorites',
      'closing',
    ]);
  });

  it('melewati slide favorit kalau tidak ada kata dan emoji', () => {
    expect(kinds(baseStats({ topWord: null, topEmoji: null }))).not.toContain('favorites');
  });

  it('tetap menampilkan slide favorit kalau salah satunya ada', () => {
    expect(kinds(baseStats({ topWord: null }))).toContain('favorites');
  });

  it('award muncul sesuai urutan rencana, apa pun urutan di Stats', () => {
    const awards: Award[] = [
      { id: 'paling-lama-membalas', winner: 'Albin', value: 60 * MINUTE },
      { id: 'raja-media', winner: 'Budi', value: 12 },
      { id: 'paling-wkwk', winner: 'Citra', value: 10 },
    ];
    expect(kinds(baseStats({ awards })).slice(6)).toEqual([
      'raja-media',
      'paling-wkwk',
      'paling-lama-membalas',
      'closing',
    ]);
  });

  it('semua award menang: 13 slide', () => {
    const all = (
      [
        'raja-media',
        'begadang',
        'pembuka-obrolan',
        'paling-wkwk',
        'tukang-hapus',
        'paling-lama-membalas',
      ] as const
    ).map((id): Award => ({ id, winner: 'Albin', value: 10 }));
    expect(buildSlides(baseStats({ awards: all }))).toHaveLength(13);
  });
});

describe('averageMood', () => {
  it('mengikuti batas di rencana', () => {
    expect(averageMood(100.1)).toBe('busy');
    expect(averageMood(100)).toBe('steady');
    expect(averageMood(20)).toBe('steady');
    expect(averageMood(19.9)).toBe('calm');
  });
});
