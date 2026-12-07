import { copy } from '../copy/id.ts';
import { Tally } from './tally.ts';
import type { Award, AwardId, Message } from './types.ts';

const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

/** Angka-angka aturan award dari rencana.md bagian 7. */
export const AWARD_RULES = {
  mediaMin: 10,
  /** Jam mulai (termasuk) dan jam selesai (tidak termasuk): 00.00 sampai 03.59. */
  lateNightFromHour: 0,
  lateNightToHour: 4,
  lateNightMin: 10,
  openerSilenceMs: 3 * HOUR_MS,
  openerMin: 5,
  laughMin: 10,
  deletedMin: 3,
  replyMaxGapMs: 12 * HOUR_MS,
  replyMin: 20,
} as const;

/** Pola tawa dari rencana. Juga dipakai untuk membuang "wkwk" dari kata favorit. */
export const LAUGH_PATTERNS: readonly RegExp[] = [
  /\b(w+k+)+w*\b/i,
  /\b(ha){2,}h?\b/i,
  /\bawok(awok)+\b/i,
];

export function isLaughter(text: string): boolean {
  return LAUGH_PATTERNS.some((pattern) => pattern.test(text));
}

interface Authored extends Message {
  author: string;
}

function authored(messages: readonly Message[]): Authored[] {
  return messages.filter((m): m is Authored => m.type !== 'system' && m.author !== null);
}

/** Award berbasis hitungan: siapa yang paling banyak memenuhi syarat. */
function countAward(
  id: AwardId,
  messages: readonly Authored[],
  min: number,
  qualifies: (message: Authored, index: number) => boolean,
): Award | null {
  const tally = new Tally<string>();
  messages.forEach((message, index) => {
    if (qualifies(message, index)) tally.add(message.author, index);
  });
  const top = tally.top();
  return top && top.count >= min ? { id, winner: top.key, value: top.count } : null;
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle] ?? 0;
  if (sorted.length % 2 === 1) return upper;
  return ((sorted[middle - 1] ?? 0) + upper) / 2;
}

/**
 * Paling Lama Membalas. Waktu balas dihitung saat pesan seseorang tepat didahului
 * pesan anggota lain dengan jeda di bawah 12 jam. Pemenang: median tertinggi di antara
 * anggota dengan minimal 20 balasan. Kalau median seri, menang yang lebih dulu
 * mencapai 20 balasan.
 */
function slowestReplier(messages: readonly Authored[]): Award | null {
  const gaps = new Map<string, number[]>();
  const reachedMinAt = new Map<string, number>();

  messages.forEach((message, index) => {
    const previous = messages[index - 1];
    if (!previous || previous.author === message.author) return;
    const gap = message.timestamp.getTime() - previous.timestamp.getTime();
    if (gap < 0 || gap >= AWARD_RULES.replyMaxGapMs) return;

    const list = gaps.get(message.author) ?? [];
    list.push(gap);
    gaps.set(message.author, list);
    if (list.length === AWARD_RULES.replyMin) reachedMinAt.set(message.author, index);
  });

  let best: { author: string; median: number; reachedAt: number } | null = null;
  for (const [author, list] of gaps) {
    const reachedAt = reachedMinAt.get(author);
    if (reachedAt === undefined) continue;
    const value = median(list);
    if (
      best === null ||
      value > best.median ||
      (value === best.median && reachedAt < best.reachedAt)
    ) {
      best = { author, median: value, reachedAt };
    }
  }
  return best ? { id: 'paling-lama-membalas', winner: best.author, value: best.median } : null;
}

/** Hitung semua award. Pesan sistem diabaikan. Award tanpa pemenang tidak dikembalikan. */
export function computeAwards(allMessages: readonly Message[]): Award[] {
  const messages = authored(allMessages);

  const results: Array<Award | null> = [
    countAward('raja-media', messages, AWARD_RULES.mediaMin, (m) => m.type === 'media'),
    countAward('begadang', messages, AWARD_RULES.lateNightMin, (m) => {
      const hour = m.timestamp.getHours();
      return hour >= AWARD_RULES.lateNightFromHour && hour < AWARD_RULES.lateNightToHour;
    }),
    countAward('pembuka-obrolan', messages, AWARD_RULES.openerMin, (m, index) => {
      const previous = messages[index - 1];
      if (!previous) return false;
      return m.timestamp.getTime() - previous.timestamp.getTime() >= AWARD_RULES.openerSilenceMs;
    }),
    countAward(
      'paling-wkwk',
      messages,
      AWARD_RULES.laughMin,
      (m) => m.type === 'text' && isLaughter(m.text),
    ),
    countAward('tukang-hapus', messages, AWARD_RULES.deletedMin, (m) => m.type === 'deleted'),
    slowestReplier(messages),
  ];

  return results.filter((award): award is Award => award !== null);
}

/** Di bawah 1 jam: "x menit". Mulai 1 jam: "x jam y menit" (atau "x jam" kalau menitnya 0). */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.max(1, Math.round(ms / MINUTE_MS));
  if (totalMinutes < 60) return copy.duration.minutes(totalMinutes);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0 ? copy.duration.hours(hours) : copy.duration.hoursMinutes(hours, minutes);
}
