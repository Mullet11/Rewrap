/**
 * Jalankan parser terhadap export asli di folder samples/ (tidak di-commit).
 * Hanya mencetak angka dan "bentuk" baris yang gagal dikenali. Isi chat tidak dicetak:
 * huruf diganti "a" dan angka diganti "9".
 *
 * Pakai: npm run check:samples
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseChat } from '../src/core/parser.ts';
import type { MessageType } from '../src/core/types.ts';

const SAMPLES_DIR = join(import.meta.dirname, '..', 'samples');

function shape(line: string): string {
  return line
    .replace(/\p{L}/gu, 'a')
    .replace(/\p{N}/gu, '9')
    .replace(/\u200E/g, '<LRM>')
    .replace(/\u202F/g, '<NNBSP>')
    .slice(0, 60);
}

if (!existsSync(SAMPLES_DIR)) {
  console.log('Folder samples/ belum ada. Taruh file .txt export di sana dulu.');
  process.exit(0);
}

const files = readdirSync(SAMPLES_DIR).filter((name) => name.toLowerCase().endsWith('.txt'));
if (files.length === 0) {
  console.log('Tidak ada file .txt di samples/. File .zip perlu diekstrak dulu.');
  process.exit(0);
}

for (const name of files) {
  const content = readFileSync(join(SAMPLES_DIR, name), 'utf8');
  const lines = content.split(/\r\n|\r|\n/);
  const result = parseChat(content);
  const counts: Record<MessageType, number> = { text: 0, media: 0, deleted: 0, system: 0 };
  for (const m of result.messages) counts[m.type] += 1;
  const authors = new Set(result.messages.map((m) => m.author).filter((a) => a !== null));

  console.log(`\n${name}`);
  console.log(`  baris tidak kosong : ${result.totalLines}`);
  console.log(`  pesan              : ${result.messages.length}`);
  console.log(`  per jenis          : ${JSON.stringify(counts)}`);
  console.log(`  jumlah pengirim    : ${authors.size}`);
  console.log(`  urutan tanggal     : ${result.dateOrder}`);
  console.log(`  gagal dikenali     : ${result.unrecognizedLines}`);
  for (const lineNumber of result.unrecognizedLineNumbers.slice(0, 10)) {
    console.log(`    baris ${lineNumber}: ${shape(lines[lineNumber - 1] ?? '')}`);
  }
}
