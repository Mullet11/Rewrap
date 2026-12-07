import { AWARD_ORDER } from './slides.ts';
import type { Award, Stats } from './types.ts';

/** Ukuran kartu share (rencana bagian 9). */
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;
export const CARD_TOP_MEMBERS = 3;
export const CARD_AWARDS = 2;

/** Dua award pertama yang punya pemenang, mengikuti urutan slide. */
export function pickCardAwards(stats: Stats): Award[] {
  return AWARD_ORDER.map((id) => stats.awards.find((award) => award.id === id))
    .filter((award): award is Award => award !== undefined)
    .slice(0, CARD_AWARDS);
}

/** Nama file PNG, misalnya "rewrap-geng-kos.png". */
export function cardFileName(groupName: string): string {
  const slug = groupName
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');
  return slug ? `rewrap-${slug}.png` : 'rewrap.png';
}
