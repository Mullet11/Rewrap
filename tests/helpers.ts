import type { Message, MessageType } from '../src/core/types.ts';

export const MINUTE = 60 * 1000;
export const HOUR = 60 * MINUTE;

/** Tanggal lokal dari "YYYY-MM-DD HH:MM". */
export function at(spec: string): Date {
  const [datePart = '', timePart = '00:00'] = spec.split(' ');
  const [y = 0, mo = 1, d = 1] = datePart.split('-').map(Number);
  const [h = 0, mi = 0] = timePart.split(':').map(Number);
  return new Date(y, mo - 1, d, h, mi);
}

export function msg(
  timestamp: Date,
  author: string | null,
  type: MessageType = 'text',
  text = 'halo',
): Message {
  return { timestamp, author, type, text };
}

/** Satu langkah percakapan: pengirim, jeda dari pesan sebelumnya (ms), jenis, isi. */
export type Step = [author: string, gapMs: number, type?: MessageType, text?: string];

/** Susun pesan berurutan mulai dari start, tiap pesan berjarak gapMs dari sebelumnya. */
export function conversation(start: Date, steps: readonly Step[]): Message[] {
  let time = start.getTime();
  return steps.map(([author, gapMs, type = 'text', text = 'halo']) => {
    time += gapMs;
    return msg(new Date(time), author, type, text);
  });
}

/** Ulangi daftar langkah sebanyak n kali. */
export function repeat(n: number, steps: readonly Step[]): Step[] {
  return Array.from({ length: n }, () => steps).flat();
}
