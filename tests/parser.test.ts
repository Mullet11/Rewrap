import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectDateOrder, extractGroupName, parseChat } from '../src/core/parser.ts';
import type { Message, MessageType } from '../src/core/types.ts';

const FIXTURES = join(import.meta.dirname, 'fixtures');
const fixture = (name: string): string => readFileSync(join(FIXTURES, name), 'utf8');

function countByType(messages: Message[]): Record<MessageType, number> {
  const counts: Record<MessageType, number> = { text: 0, media: 0, deleted: 0, system: 0 };
  for (const m of messages) counts[m.type] += 1;
  return counts;
}

function at(messages: Message[], index: number): Message {
  const message = messages[index];
  if (!message) throw new Error(`Pesan ke-${index} tidak ada`);
  return message;
}

/** Tanggal lokal dalam bentuk yang mudah dibandingkan. */
function stamp(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

describe('Android, bahasa Indonesia, 24 jam', () => {
  const result = parseChat(fixture('android-id.txt'));
  const { messages } = result;

  it('mengenali semua baris', () => {
    expect(messages).toHaveLength(14);
    expect(result.unrecognizedLines).toBe(0);
    expect(result.dateOrder).toBe('DMY');
  });

  it('menghitung jenis pesan', () => {
    expect(countByType(messages)).toEqual({ text: 5, media: 1, deleted: 2, system: 6 });
  });

  it('membaca tanggal DD/MM/YY dan jam bertitik', () => {
    expect(stamp(at(messages, 4).timestamp)).toBe('2025-12-07 08:05:00');
    expect(stamp(at(messages, 8).timestamp)).toBe('2025-12-13 21:31:00');
    expect(stamp(at(messages, 11).timestamp)).toBe('2026-01-01 00:15:00');
  });

  it('memisahkan pengirim dan isi', () => {
    expect(at(messages, 4)).toMatchObject({
      author: 'Albin',
      text: 'besok rapat jam berapa?',
      type: 'text',
    });
  });

  it('hanya memisahkan pada titik dua pertama', () => {
    expect(at(messages, 10)).toMatchObject({ author: 'Budi', text: 'catatan: bawa rompi' });
  });

  it('menggabungkan pesan multi-baris', () => {
    expect(at(messages, 5)).toMatchObject({
      author: 'Budi',
      text: 'jam 7 aja\nabis isya\njangan telat ya',
      type: 'text',
    });
  });

  it('menandai pesan sistem tanpa pengirim', () => {
    for (const index of [0, 1, 2, 3, 12, 13]) {
      expect(at(messages, index)).toMatchObject({ author: null, type: 'system' });
    }
    expect(at(messages, 12).text).toBe('Citra keluar');
  });

  it('tidak menganggap nama grup yang berisi titik dua sebagai pengirim', () => {
    expect(at(messages, 13)).toMatchObject({ author: null, type: 'system' });
  });

  it('mengenali media dan pesan dihapus', () => {
    expect(at(messages, 6)).toMatchObject({ author: 'Citra', type: 'media' });
    expect(at(messages, 7)).toMatchObject({ author: 'Citra', type: 'deleted' });
    expect(at(messages, 8)).toMatchObject({ author: 'Budi', type: 'deleted' });
  });
});

/** Pola dari sample export asli (Android, bahasa Indonesia), isi dikarang ulang. */
describe('Android, bahasa Indonesia, pola versi baru', () => {
  const raw = fixture('android-id-baru.txt');
  const result = parseChat(raw);
  const { messages } = result;

  it('fixture memakai LRM seperti export asli', () => {
    expect(raw).toContain(String.fromCharCode(0x200e));
  });

  it('mengenali semua baris', () => {
    expect(messages).toHaveLength(10);
    expect(result.unrecognizedLines).toBe(0);
  });

  it('menghitung jenis pesan', () => {
    expect(countByType(messages)).toEqual({ text: 3, media: 2, deleted: 1, system: 4 });
  });

  it('"Pesan ini dihapus" tanpa kata "telah" dianggap pesan dihapus', () => {
    expect(at(messages, 4)).toMatchObject({ author: 'Budi', type: 'deleted' });
  });

  it('"<Video note omitted>" dan kartu kontak terlampir dianggap media', () => {
    expect(at(messages, 3)).toMatchObject({ author: 'Albin', type: 'media' });
    expect(at(messages, 5)).toMatchObject({ author: 'Citra', type: 'media' });
  });

  it('pesan sistem yang diawali LRM tetap pesan sistem', () => {
    for (const index of [0, 1, 2, 9]) {
      expect(at(messages, index)).toMatchObject({ author: null, type: 'system' });
    }
  });

  it('penanda diedit dibuang, polling dan lokasi tetap teks', () => {
    expect(at(messages, 6)).toMatchObject({ text: 'jadi bayar kos tanggal berapa', type: 'text' });
    expect(at(messages, 7)).toMatchObject({ author: 'Budi', type: 'text' });
    expect(at(messages, 7).text.split('\n')).toHaveLength(4);
    expect(at(messages, 8)).toMatchObject({ author: 'Citra', type: 'text' });
  });
});

describe('Android, bahasa Inggris, 12 jam', () => {
  const result = parseChat(fixture('android-en.txt'));
  const { messages } = result;

  it('mengenali semua baris dan mendeteksi MM/DD', () => {
    expect(messages).toHaveLength(11);
    expect(result.unrecognizedLines).toBe(0);
    expect(result.dateOrder).toBe('MDY');
  });

  it('menghitung jenis pesan', () => {
    expect(countByType(messages)).toEqual({ text: 4, media: 1, deleted: 2, system: 4 });
  });

  it('mengubah AM/PM ke 24 jam, termasuk 12 AM dan 12 PM', () => {
    expect(stamp(at(messages, 3).timestamp)).toBe('2025-12-07 12:30:00');
    expect(stamp(at(messages, 4).timestamp)).toBe('2025-12-07 22:08:00');
    expect(stamp(at(messages, 6).timestamp)).toBe('2025-12-08 00:05:00');
    expect(stamp(at(messages, 10).timestamp)).toBe('2025-12-31 23:59:00');
  });

  it('mengenali media dan pesan dihapus', () => {
    expect(at(messages, 5)).toMatchObject({ author: 'Budi', type: 'media' });
    expect(at(messages, 7)).toMatchObject({ author: 'Citra', type: 'deleted' });
    expect(at(messages, 8)).toMatchObject({ author: 'Albin', type: 'deleted' });
  });

  it('menggabungkan pesan multi-baris', () => {
    expect(at(messages, 9).text).toBe('list:\n- tenda\n- senter');
  });

  it('menandai pesan sistem', () => {
    for (const index of [0, 1, 2, 10]) {
      expect(at(messages, index)).toMatchObject({ author: null, type: 'system' });
    }
  });
});

describe('iPhone, bahasa Indonesia', () => {
  const raw = fixture('iphone-id.txt');
  const result = parseChat(raw);
  const { messages } = result;

  it('fixture memang berisi karakter tak terlihat', () => {
    expect(raw).toContain('\u200E');
  });

  it('mengenali semua baris', () => {
    expect(messages).toHaveLength(12);
    expect(result.unrecognizedLines).toBe(0);
    expect(result.dateOrder).toBe('DMY');
  });

  it('menghitung jenis pesan', () => {
    expect(countByType(messages)).toEqual({ text: 3, media: 3, deleted: 2, system: 4 });
  });

  it('membaca jam dengan detik', () => {
    expect(stamp(at(messages, 3).timestamp)).toBe('2025-12-07 08:05:15');
    expect(stamp(at(messages, 7).timestamp)).toBe('2025-12-20 19:00:00');
  });

  it('membuang karakter tak terlihat, termasuk di awal baris', () => {
    expect(at(messages, 3)).toMatchObject({ author: 'Albin', text: 'besok rapat jam berapa?' });
    for (const m of messages) {
      expect(m.text).not.toMatch(/[\u200E\u200F\u202A-\u202E\uFEFF]/);
      expect(m.author ?? '').not.toMatch(/[\u200E\u200F\u202A-\u202E\uFEFF]/);
    }
  });

  it('menandai pesan sistem iPhone yang memakai nama grup sebagai pengirim', () => {
    for (const index of [0, 1, 2, 11]) {
      expect(at(messages, index)).toMatchObject({ author: null, type: 'system' });
    }
    expect(at(messages, 2).text).toBe('Albin menambahkan Budi');
  });

  it('mengenali media, termasuk dokumen dengan nama file', () => {
    expect(at(messages, 5)).toMatchObject({ author: 'Citra', type: 'media' });
    expect(at(messages, 6)).toMatchObject({ author: 'Citra', type: 'media' });
    expect(at(messages, 10)).toMatchObject({ author: 'Citra', type: 'media' });
  });

  it('mengenali pesan dihapus yang diakhiri titik', () => {
    expect(at(messages, 7)).toMatchObject({ author: 'Budi', type: 'deleted' });
    expect(at(messages, 8)).toMatchObject({ author: 'Albin', type: 'deleted' });
  });

  it('membuang penanda pesan diedit', () => {
    expect(at(messages, 9)).toMatchObject({ text: 'jadi jam 7 ya', type: 'text' });
  });

  it('menggabungkan pesan multi-baris', () => {
    expect(at(messages, 4).text).toBe('jam 7 aja\nabis isya');
  });
});

describe('iPhone, bahasa Inggris, 12 jam', () => {
  const raw = fixture('iphone-en.txt');
  const result = parseChat(raw);
  const { messages } = result;

  it('fixture memakai spasi sempit sebelum AM/PM', () => {
    expect(raw).toContain('\u202FPM');
  });

  it('mengenali semua baris dan mendeteksi MM/DD', () => {
    expect(messages).toHaveLength(15);
    expect(result.unrecognizedLines).toBe(0);
    expect(result.dateOrder).toBe('MDY');
  });

  it('menghitung jenis pesan', () => {
    expect(countByType(messages)).toEqual({ text: 3, media: 6, deleted: 2, system: 4 });
  });

  it('membaca jam 12 jam dengan detik', () => {
    expect(stamp(at(messages, 3).timestamp)).toBe('2025-12-07 22:08:15');
    expect(stamp(at(messages, 10).timestamp)).toBe('2025-12-20 19:00:00');
  });

  it('mengenali semua jenis media', () => {
    for (const index of [4, 5, 6, 7, 8, 9]) {
      expect(at(messages, index).type).toBe('media');
    }
  });

  it('mengenali pesan dihapus dan membuang penanda diedit', () => {
    expect(at(messages, 10).type).toBe('deleted');
    expect(at(messages, 11).type).toBe('deleted');
    expect(at(messages, 12)).toMatchObject({ author: 'Albin', text: 'see you at 7', type: 'text' });
  });

  it('menggabungkan pesan multi-baris', () => {
    expect(at(messages, 13).text).toBe('packing list:\ntent\nflashlight');
  });

  it('menandai pesan sistem', () => {
    for (const index of [0, 1, 2, 14]) {
      expect(at(messages, index)).toMatchObject({ author: null, type: 'system' });
    }
  });
});

describe('urutan tanggal ambigu', () => {
  it('memakai DD/MM kalau semua angka <= 12', () => {
    const result = parseChat(fixture('ambiguous.txt'));
    expect(result.dateOrder).toBe('DMY');
    expect(result.messages).toHaveLength(3);
    expect(stamp(at(result.messages, 0).timestamp)).toBe('2025-04-03 09:15:00');
    expect(stamp(at(result.messages, 2).timestamp)).toBe('2025-04-05 21:00:00');
  });

  it('detectDateOrder mengikuti aturan rencana', () => {
    expect(detectDateOrder([])).toBe('DMY');
    expect(detectDateOrder([[3, 4]])).toBe('DMY');
    expect(
      detectDateOrder([
        [3, 4],
        [13, 4],
      ]),
    ).toBe('DMY');
    expect(
      detectDateOrder([
        [3, 4],
        [4, 13],
      ]),
    ).toBe('MDY');
  });

  it('cukup satu tanggal pembeda di mana pun dalam file', () => {
    const chat = [
      '01/02/25 10.00 - Albin: satu',
      '01/02/25 10.01 - Budi: dua',
      '02/14/25 10.02 - Citra: tiga',
    ].join('\n');
    const result = parseChat(chat);
    expect(result.dateOrder).toBe('MDY');
    expect(stamp(at(result.messages, 0).timestamp)).toBe('2025-01-02 10:00:00');
  });
});

describe('kasus tepi', () => {
  it('menerima akhir baris CRLF', () => {
    const chat = '07/12/25 08.05 - Albin: halo\r\nbaris kedua\r\n07/12/25 08.06 - Budi: hai\r\n';
    const { messages } = parseChat(chat);
    expect(messages).toHaveLength(2);
    expect(at(messages, 0).text).toBe('halo\nbaris kedua');
  });

  it('menerima BOM di awal file', () => {
    const { messages, unrecognizedLines } = parseChat('\uFEFF07/12/25 08.05 - Albin: halo');
    expect(messages).toHaveLength(1);
    expect(unrecognizedLines).toBe(0);
  });

  it('menghitung baris sebelum pesan pertama sebagai gagal dikenali', () => {
    const result = parseChat('judul aneh\n07/12/25 08.05 - Albin: halo');
    expect(result.messages).toHaveLength(1);
    expect(result.unrecognizedLines).toBe(1);
    expect(result.unrecognizedLineNumbers).toEqual([1]);
  });

  it('menghitung baris mirip tanggal yang tidak cocok sebagai gagal dikenali', () => {
    const chat = ['07/12/25 08.05 - Albin: halo', '07/12/25 tanpa jam - Budi: hai'].join('\n');
    const result = parseChat(chat);
    expect(result.messages).toHaveLength(1);
    expect(result.unrecognizedLines).toBe(1);
    expect(result.unrecognizedLineNumbers).toEqual([2]);
  });

  it('menolak tanggal dan jam yang tidak mungkin', () => {
    const chat = [
      '07/12/25 08.05 - Albin: halo',
      '31/02/25 08.06 - Budi: tanggal 31 Februari',
      '07/12/25 25.00 - Citra: jam 25',
    ].join('\n');
    const result = parseChat(chat);
    expect(result.messages).toHaveLength(1);
    expect(result.unrecognizedLines).toBe(2);
  });

  it('teks biasa yang bukan export WhatsApp menghasilkan nol pesan', () => {
    const result = parseChat('Ini cuma catatan belanja.\nTelur\nGula');
    expect(result.messages).toHaveLength(0);
    expect(result.unrecognizedLines).toBe(3);
  });

  it('file kosong menghasilkan nol pesan', () => {
    const result = parseChat('');
    expect(result.messages).toHaveLength(0);
    expect(result.totalLines).toBe(0);
  });

  it('pesan berisi teks penanda di tengah kalimat tetap dianggap teks', () => {
    const { messages } = parseChat(
      '07/12/25 08.05 - Albin: tadi ada <Media omitted> di grup sebelah',
    );
    expect(at(messages, 0).type).toBe('text');
  });
});

describe('extractGroupName', () => {
  it.each([
    ['Chat WhatsApp dengan Panitia Futsal.txt', 'Panitia Futsal'],
    ['WhatsApp Chat with Weekend Trip.txt', 'Weekend Trip'],
    ['WhatsApp Chat - Weekend Trip.zip', 'Weekend Trip'],
    ['WhatsApp Chat - Weekend Trip (1).zip', 'Weekend Trip'],
    ['C:\\Downloads\\Chat WhatsApp dengan Geng Kos.zip', 'Geng Kos'],
  ])('%s menjadi %s', (fileName, expected) => {
    expect(extractGroupName(fileName)).toBe(expected);
  });

  it('mengembalikan null kalau pola tidak dikenali', () => {
    expect(extractGroupName('_chat.txt')).toBeNull();
    expect(extractGroupName('catatan.txt')).toBeNull();
  });
});
