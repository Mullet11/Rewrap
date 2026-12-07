import { describe, expect, it } from 'vitest';
import { cardFileName, pickCardAwards } from '../src/core/share.ts';
import { computeStats } from '../src/core/stats.ts';
import type { Award, Stats } from '../src/core/types.ts';
import { at, msg } from './helpers.ts';

function statsWith(awards: Award[]): Stats {
  const stats = computeStats([
    msg(at('2025-12-01 08:00'), 'Albin', 'text', 'kopi'),
    msg(at('2025-12-01 08:01'), 'Budi', 'text', 'teh'),
    msg(at('2025-12-01 08:02'), 'Citra', 'text', 'susu'),
  ]);
  if (!stats) throw new Error('stats null');
  return { ...stats, awards };
}

const award = (id: Award['id'], winner = 'Albin'): Award => ({ id, winner, value: 1 });

describe('pickCardAwards', () => {
  it('mengambil dua award pertama sesuai urutan slide, bukan urutan di array', () => {
    const picked = pickCardAwards(
      statsWith([award('tukang-hapus'), award('paling-wkwk'), award('raja-media')]),
    );
    expect(picked.map((a) => a.id)).toEqual(['raja-media', 'paling-wkwk']);
  });

  it('mengembalikan satu award kalau hanya satu yang punya pemenang', () => {
    expect(pickCardAwards(statsWith([award('begadang')])).map((a) => a.id)).toEqual(['begadang']);
  });

  it('kosong kalau tidak ada award', () => {
    expect(pickCardAwards(statsWith([]))).toEqual([]);
  });
});

describe('cardFileName', () => {
  it('mengubah nama grup jadi slug huruf kecil', () => {
    expect(cardFileName('Geng Kos Pak Haji')).toBe('rewrap-geng-kos-pak-haji.png');
  });

  it('membuang aksen dan emoji', () => {
    const name = 'Café Ñusantara ' + String.fromCodePoint(0x1f525);
    expect(cardFileName(name)).toBe('rewrap-cafe-nusantara.png');
  });

  it('memakai nama bawaan kalau tidak ada huruf atau angka yang tersisa', () => {
    expect(cardFileName(String.fromCodePoint(0x1f525, 0x1f525))).toBe('rewrap.png');
  });

  it('memotong slug panjang tanpa tanda hubung di ujung', () => {
    const file = cardFileName('Alumni SMA Negeri 1 Banjarbaru Angkatan 2019 Kelas IPA');
    const slug = file.slice('rewrap-'.length, -'.png'.length);
    expect(slug.length).toBeLessThanOrEqual(40);
    expect(slug.endsWith('-')).toBe(false);
  });
});
