import { computeAwards, isLaughter } from './awards.ts';
import { STOPWORDS } from './stopwords.ts';
import { Tally } from './tally.ts';
import type { Message, Stats } from './types.ts';

const TOP_MEMBERS = 5;
const MIN_WORD_LENGTH = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

const URL_PATTERN = /(?:https?:\/\/|www\.)\S+/gi;
/** Pemisah kata: semua yang bukan huruf. Angka ikut terbuang di sini. */
const NON_LETTERS = /[^\p{L}\p{M}]+/u;
const PICTOGRAPHIC = /\p{Extended_Pictographic}/u;
/** Pengubah warna kulit dan variation selector 16, dibuang supaya 👍 dan 👍🏽 dihitung sama. */
const EMOJI_MODIFIERS = new RegExp(
  `[${String.fromCodePoint(0x1f3fb)}-${String.fromCodePoint(0x1f3ff)}]|${String.fromCodePoint(0xfe0f)}`,
  'gu',
);

let segmenter: Intl.Segmenter | null = null;

/** Kata yang dihitung untuk kata favorit, sudah huruf kecil dan tersaring. */
export function extractWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(URL_PATTERN, ' ')
    .split(NON_LETTERS)
    .filter(
      (word) => [...word].length >= MIN_WORD_LENGTH && !STOPWORDS.has(word) && !isLaughter(word),
    );
}

/** Emoji di dalam teks. Satu emoji gabungan (misalnya keluarga) dihitung satu. */
export function extractEmojis(text: string): string[] {
  if (!PICTOGRAPHIC.test(text)) return [];
  segmenter ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const emojis: string[] = [];
  for (const { segment } of segmenter.segment(text)) {
    if (PICTOGRAPHIC.test(segment)) emojis.push(segment.replace(EMOJI_MODIFIERS, ''));
  }
  return emojis;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Selisih hari kalender, aman dari pergeseran jam musim panas. */
function calendarDaysBetween(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / DAY_MS);
}

/**
 * Ubah daftar pesan jadi statistik. Pesan sistem diabaikan.
 * Mengembalikan null kalau tidak ada satu pun pesan dari anggota.
 * Pesan dianggap sudah urut kronologis (urutan file export).
 */
export function computeStats(allMessages: readonly Message[]): Stats | null {
  const messages = allMessages.filter((m) => m.type !== 'system' && m.author !== null);
  const first = messages[0];
  const last = messages[messages.length - 1];
  if (!first || !last) return null;

  const members = new Tally<string>();
  const hours = new Tally<number>();
  const weekdays = new Tally<number>();
  const days = new Tally<string>();
  const words = new Tally<string>();
  const emojis = new Tally<string>();
  const heatmap = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));

  let wordOrder = 0;
  let emojiOrder = 0;

  messages.forEach((message, index) => {
    const { timestamp } = message;
    members.add(message.author ?? '', index);
    hours.add(timestamp.getHours(), index);
    weekdays.add(timestamp.getDay(), index);
    days.add(dayKey(timestamp), index);
    const row = heatmap[timestamp.getDay()];
    if (row) row[timestamp.getHours()] = (row[timestamp.getHours()] ?? 0) + 1;

    // Kata dan emoji hanya dari pesan teks, supaya penanda media dan pesan dihapus tidak ikut.
    if (message.type !== 'text') return;
    for (const word of extractWords(message.text)) words.add(word, wordOrder++);
    for (const emoji of extractEmojis(message.text)) emojis.add(emoji, emojiOrder++);
  });

  const total = messages.length;
  const daySpan = calendarDaysBetween(first.timestamp, last.timestamp) + 1;
  const busiestDay = days.top();
  const [year = 0, month = 1, day = 1] = (busiestDay?.key ?? '').split('-').map(Number);
  const topWord = words.top();
  const topEmoji = emojis.top();

  return {
    totalMessages: total,
    memberCount: members.size,
    firstMessageAt: first.timestamp,
    lastMessageAt: last.timestamp,
    daySpan,
    activeDays: days.size,
    averagePerDay: total / daySpan,
    topMembers: members
      .ranked()
      .slice(0, TOP_MEMBERS)
      .map(({ key, count }) => ({ name: key, count, percent: (count / total) * 100 })),
    busiestHour: hours.top()?.key ?? 0,
    busiestWeekday: weekdays.top()?.key ?? 0,
    heatmap,
    busiestDate: { date: new Date(year, month - 1, day), count: busiestDay?.count ?? 0 },
    topWord: topWord ? { word: topWord.key, count: topWord.count } : null,
    topEmoji: topEmoji ? { emoji: topEmoji.key, count: topEmoji.count } : null,
    awards: computeAwards(messages),
  };
}
