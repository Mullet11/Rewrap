import {
  AUTHOR_SEPARATOR,
  DATE_LIKE_START,
  DELETED_MARKERS,
  EDITED_MARKERS,
  FILE_NAME_PATTERNS,
  HEADER_PATTERNS,
  INVISIBLE_CHARS,
  LRM,
  MAX_AUTHOR_LENGTH,
  MEDIA_MARKERS,
  MEDIA_PATTERNS,
  MEDIA_SUFFIX_MARKERS,
  NON_AUTHOR_CHARS,
  SPECIAL_SPACES,
} from './formats.ts';
import type { DateOrder, Message, MessageType, ParseResult } from './types.ts';

const MAX_REPORTED_LINE_NUMBERS = 50;

interface Header {
  first: number;
  second: number;
  year: number;
  hour: number;
  minute: number;
  second_: number;
  meridiem: 'A' | 'P' | null;
  rest: string;
}

interface Draft {
  timestamp: Date;
  /** Kandidat pengirim. null kalau baris tidak punya pola "Nama: ". */
  author: string | null;
  lines: string[];
  /** Isi pesan diawali LRM (penanda pesan sistem atau media di iPhone). */
  startsWithMark: boolean;
}

/** Buang karakter tak terlihat dan samakan spasi khusus jadi spasi biasa. */
export function cleanLine(line: string): string {
  return line.replace(INVISIBLE_CHARS, '').replace(SPECIAL_SPACES, ' ');
}

function toInt(value: string | undefined): number {
  return value === undefined ? 0 : Number.parseInt(value, 10);
}

function matchHeader(cleaned: string): Header | null {
  for (const pattern of HEADER_PATTERNS) {
    const m = pattern.exec(cleaned);
    if (!m) continue;
    const letter = m[7]?.toUpperCase();
    return {
      first: toInt(m[1]),
      second: toInt(m[2]),
      year: toInt(m[3]),
      hour: toInt(m[4]),
      minute: toInt(m[5]),
      second_: toInt(m[6]),
      meridiem: letter === 'A' || letter === 'P' ? letter : null,
      rest: m[8] ?? '',
    };
  }
  return null;
}

/**
 * Tentukan urutan tanggal dari semua pasangan angka tanggal.
 * Angka pertama > 12 berarti DD/MM, angka kedua > 12 berarti MM/DD,
 * selain itu pakai DD/MM (default Indonesia).
 */
export function detectDateOrder(pairs: ReadonlyArray<readonly [number, number]>): DateOrder {
  if (pairs.some(([first]) => first > 12)) return 'DMY';
  if (pairs.some(([, second]) => second > 12)) return 'MDY';
  return 'DMY';
}

function toDate(header: Header, order: DateOrder): Date | null {
  const day = order === 'DMY' ? header.first : header.second;
  const month = order === 'DMY' ? header.second : header.first;
  const year = header.year < 100 ? 2000 + header.year : header.year;

  let hour = header.hour;
  if (header.meridiem !== null) {
    if (hour < 1 || hour > 12) return null;
    if (header.meridiem === 'A') hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
  }
  if (hour > 23 || header.minute > 59 || header.second_ > 59) return null;

  const date = new Date(year, month - 1, day, hour, header.minute, header.second_);
  // Tolak tanggal yang "meluber", misalnya 31/02 yang oleh Date diubah jadi 3 Maret.
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

function splitAuthor(rawLine: string, cleanedRest: string): Omit<Draft, 'timestamp'> {
  const index = cleanedRest.indexOf(AUTHOR_SEPARATOR);
  const candidate = index > 0 ? cleanedRest.slice(0, index).trim() : '';
  if (
    index <= 0 ||
    candidate.length === 0 ||
    candidate.length > MAX_AUTHOR_LENGTH ||
    NON_AUTHOR_CHARS.test(candidate)
  ) {
    return { author: null, lines: [cleanedRest], startsWithMark: false };
  }
  return {
    author: candidate,
    lines: [cleanedRest.slice(index + AUTHOR_SEPARATOR.length)],
    // WhatsApp iPhone hanya menaruh LRM tepat setelah "Nama: " untuk pesan sistem dan media.
    startsWithMark: rawLine.includes(AUTHOR_SEPARATOR + LRM),
  };
}

function normalizeForMarker(text: string): string {
  return text.trim().toLowerCase().replace(/\.+$/, '').trim();
}

function stripEdited(text: string): string {
  let result = text;
  for (const pattern of EDITED_MARKERS) result = result.replace(pattern, '');
  return result;
}

function isDeleted(normalized: string): boolean {
  return DELETED_MARKERS.includes(normalized);
}

function isMedia(normalized: string): boolean {
  if (MEDIA_MARKERS.includes(normalized)) return true;
  if (MEDIA_SUFFIX_MARKERS.some((marker) => normalized.endsWith(` ${marker}`))) return true;
  return MEDIA_PATTERNS.some((pattern) => pattern.test(normalized));
}

function finalize(draft: Draft): Message {
  const text = stripEdited(draft.lines.join('\n'));
  if (draft.author === null) {
    return { timestamp: draft.timestamp, author: null, text: text.trim(), type: 'system' };
  }
  const normalized = normalizeForMarker(text);
  let type: MessageType = 'text';
  if (isDeleted(normalized)) type = 'deleted';
  else if (isMedia(normalized)) type = 'media';
  // Di iPhone, pesan sistem ditulis "NamaGrup: <LRM>Albin menambahkan Budi".
  else if (draft.startsWithMark) type = 'system';

  return {
    timestamp: draft.timestamp,
    author: type === 'system' ? null : draft.author,
    text,
    type,
  };
}

/** Ubah isi file export WhatsApp (.txt) jadi daftar pesan. */
export function parseChat(content: string): ParseResult {
  const rawLines = content.split(/\r\n|\r|\n/);
  const cleanedLines = rawLines.map(cleanLine);
  const headers = cleanedLines.map(matchHeader);

  const pairs: Array<readonly [number, number]> = [];
  for (const header of headers) if (header) pairs.push([header.first, header.second]);
  const dateOrder = detectDateOrder(pairs);

  const messages: Message[] = [];
  const unrecognizedLineNumbers: number[] = [];
  let unrecognizedLines = 0;
  let totalLines = 0;
  let current: Draft | null = null;

  const markUnrecognized = (index: number): void => {
    unrecognizedLines += 1;
    if (unrecognizedLineNumbers.length < MAX_REPORTED_LINE_NUMBERS) {
      unrecognizedLineNumbers.push(index + 1);
    }
  };

  rawLines.forEach((rawLine, index) => {
    const cleaned = cleanedLines[index] ?? '';
    if (cleaned.trim().length > 0) totalLines += 1;

    const header = headers[index];
    const timestamp = header ? toDate(header, dateOrder) : null;

    if (header && timestamp) {
      if (current) messages.push(finalize(current));
      current = { timestamp, ...splitAuthor(rawLine, header.rest) };
      return;
    }

    if (cleaned.trim().length > 0 && (current === null || DATE_LIKE_START.test(cleaned.trim()))) {
      markUnrecognized(index);
    }
    // Baris tanpa pola tanggal adalah lanjutan pesan sebelumnya.
    if (current) current.lines.push(cleaned);
  });

  if (current) messages.push(finalize(current));

  return { messages, dateOrder, totalLines, unrecognizedLines, unrecognizedLineNumbers };
}

/** Ambil nama grup dari nama file export. Mengembalikan null kalau polanya tidak dikenali. */
export function extractGroupName(fileName: string): string | null {
  const base = (fileName.split(/[\\/]/).pop() ?? fileName)
    .replace(/\.(txt|zip)$/i, '')
    // Nama duplikat dari browser, misalnya "WhatsApp Chat with X (1).zip".
    .replace(/\s\(\d+\)$/, '')
    .trim();
  for (const pattern of FILE_NAME_PATTERNS) {
    const name = pattern.exec(base)?.[1]?.trim();
    if (name) return name;
  }
  return null;
}
