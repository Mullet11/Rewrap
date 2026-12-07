/**
 * Uji performa: membuat chat karangan berisi 40.000 pesan, lalu mengukur waktu proses
 * lengkap (buka zip, parse, statistik, award). File hasil karangan disimpan di
 * samples/perf/ (tidak di-commit) supaya bisa diunggah juga lewat browser.
 *
 * Pakai: npm run perf
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import JSZip from 'jszip';
import { analyzeFile, analyzeText } from '../src/core/analyze.ts';

const MESSAGE_COUNT = 40_000;
const RUNS = 3;
const GROUP = 'Grup Uji Performa';
const OUT_DIR = join(import.meta.dirname, '..', 'samples', 'perf');

/** PRNG kecil dengan seed tetap supaya hasilnya sama di setiap mesin. */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(2025);
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;

const MEMBERS = [
  'Albin',
  'Budi Santoso',
  'Citra',
  'Dewi Lestari',
  'Eko',
  'Fajar',
  'Gita',
  'Hana',
  'Irfan',
  'Joko',
  'Kiki',
  'Lia',
];
const WORDS = [
  'rapat',
  'futsal',
  'besok',
  'makan',
  'tugas',
  'kampus',
  'jadwal',
  'kopi',
  'nonton',
  'motor',
  'hujan',
  'macet',
  'gajian',
  'liburan',
  'pantai',
];
const EMOJIS = [0x1f602, 0x1f525, 0x1f64f, 0x2764, 0x1f60d].map((code) =>
  String.fromCodePoint(code),
);

function body(): string {
  const roll = random();
  if (roll < 0.06) return '<Media tidak disertakan>';
  if (roll < 0.065) return 'Pesan ini telah dihapus';
  if (roll < 0.1) return 'wkwkwk';
  const words = Array.from({ length: 2 + Math.floor(random() * 10) }, () => pick(WORDS));
  if (random() < 0.15) words.push(pick(EMOJIS));
  const text = words.join(' ');
  // Sebagian kecil pesan terdiri dari beberapa baris.
  return random() < 0.03 ? `${text}\n${pick(WORDS)} ${pick(WORDS)}` : text;
}

const pad = (value: number): string => String(value).padStart(2, '0');

function buildChat(): string {
  const lines = [
    '01/01/25 08.00 - Pesan dan panggilan dienkripsi secara end-to-end.',
    `01/01/25 08.00 - Albin membuat grup "${GROUP}"`,
  ];
  // Pesan tersebar sepanjang satu tahun, rata-rata sekitar 13 menit sekali.
  let time = new Date(2025, 0, 1, 8, 1).getTime();
  const step = (365 * 24 * 60 * 60 * 1000) / MESSAGE_COUNT;
  for (let index = 0; index < MESSAGE_COUNT; index += 1) {
    time += Math.floor(random() * step * 2);
    const date = new Date(time);
    const stamp = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${pad(date.getFullYear() % 100)} ${pad(date.getHours())}.${pad(date.getMinutes())}`;
    lines.push(`${stamp} - ${pick(MEMBERS)}: ${body()}`);
  }
  return lines.join('\n');
}

const text = buildChat();
mkdirSync(OUT_DIR, { recursive: true });
const txtName = `Chat WhatsApp dengan ${GROUP}.txt`;
const zipName = `Chat WhatsApp dengan ${GROUP}.zip`;
writeFileSync(join(OUT_DIR, txtName), text);
const zip = new JSZip();
zip.file(txtName, text);
const zipBuffer = await zip.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE' });
const zipBytes = new Uint8Array(zipBuffer);
writeFileSync(join(OUT_DIR, zipName), zipBytes);

const textResult = analyzeText(text, GROUP, () => undefined);
if (!textResult.ok) throw new Error(`Analisis gagal: ${textResult.error}`);
console.log(
  `Chat karangan: ${textResult.stats.totalMessages} pesan, ${(text.length / 1024 / 1024).toFixed(1)} MB teks, zip ${(zipBuffer.byteLength / 1024).toFixed(0)} KB`,
);

const times: number[] = [];
for (let run = 0; run < RUNS; run += 1) {
  const file = new File([zipBytes], zipName, { type: 'application/zip' });
  const started = performance.now();
  const result = await analyzeFile(file, () => undefined);
  times.push(performance.now() - started);
  if (!result.ok) throw new Error(`Analisis gagal: ${result.error}`);
}
const worst = Math.max(...times);
console.log(`Zip sampai statistik: ${times.map((ms) => `${ms.toFixed(0)} ms`).join(', ')}`);
console.log(worst < 5000 ? 'Lulus: di bawah 5 detik.' : 'GAGAL: lebih dari 5 detik.');
console.log(`File untuk dicoba di browser: samples/perf/${zipName}`);
