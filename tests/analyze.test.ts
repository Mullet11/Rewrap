import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { analyzeFile, analyzeText, MIN_MESSAGES } from '../src/core/analyze.ts';
import { pickChatEntry, readExport } from '../src/core/unzip.ts';

/** Chat karangan berformat Android ID dengan jumlah pesan dan anggota tertentu. */
function chatText(messageCount: number, members: readonly string[]): string {
  const lines = ['01/12/25 08.00 - Pesan dan panggilan dienkripsi secara end-to-end.'];
  for (let i = 0; i < messageCount; i += 1) {
    const minute = String(i % 60).padStart(2, '0');
    const hour = String(9 + Math.floor(i / 60)).padStart(2, '0');
    lines.push(`01/12/25 ${hour}.${minute} - ${members[i % members.length]}: pesan ke-${i}`);
  }
  return lines.join('\n');
}

const GROUP = ['Albin', 'Budi', 'Citra'];

async function zipFile(name: string, entries: Record<string, string>): Promise<File> {
  const zip = new JSZip();
  for (const [entryName, content] of Object.entries(entries)) zip.file(entryName, content);
  const bytes = await zip.generateAsync({ type: 'arraybuffer' });
  return new File([bytes], name, { type: 'application/zip' });
}

describe('pickChatEntry', () => {
  it('mengutamakan _chat.txt, lalu nama yang sama dengan zip, lalu .txt pertama', () => {
    expect(pickChatEntry(['a.txt', '_chat.txt'], 'x.zip')).toBe('_chat.txt');
    expect(
      pickChatEntry(['catatan.txt', 'WhatsApp Chat - Geng.txt'], 'WhatsApp Chat - Geng.zip'),
    ).toBe('WhatsApp Chat - Geng.txt');
    expect(pickChatEntry(['foto.jpg', 'isi.txt'], 'x.zip')).toBe('isi.txt');
  });

  it('mengabaikan folder __MACOSX dan file selain .txt', () => {
    expect(pickChatEntry(['__MACOSX/._chat.txt', 'kontak.vcf'], 'x.zip')).toBeNull();
  });
});

describe('readExport', () => {
  it('membaca .txt langsung', async () => {
    const file = new File(['halo'], 'Chat WhatsApp dengan Geng.txt');
    expect(await readExport(file)).toEqual({ text: 'halo', innerName: null });
  });

  it('membaca .txt di dalam zip dan mengabaikan file lain', async () => {
    const file = await zipFile('WhatsApp Chat - Geng.zip', {
      '_chat.txt': 'isi chat',
      'Kontak.vcf': 'BEGIN:VCARD',
    });
    expect(await readExport(file)).toEqual({ text: 'isi chat', innerName: '_chat.txt' });
  });
});

describe('analyzeText', () => {
  it('lolos kalau ada minimal 3 anggota dan 100 pesan', () => {
    const result = analyzeText(chatText(MIN_MESSAGES, GROUP), 'Geng');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.stats.totalMessages).toBe(100);
      expect(result.groupName).toBe('Geng');
    }
  });

  it('menolak chat pribadi', () => {
    expect(analyzeText(chatText(150, ['Albin', 'Budi']), null)).toEqual({
      ok: false,
      error: 'notGroup',
    });
  });

  it('menolak chat dengan kurang dari 100 pesan', () => {
    expect(analyzeText(chatText(99, GROUP), null)).toEqual({ ok: false, error: 'tooFewMessages' });
  });

  it('menolak teks yang bukan export WhatsApp', () => {
    expect(analyzeText('daftar belanja\ntelur\ngula', null)).toEqual({
      ok: false,
      error: 'notWhatsApp',
    });
  });

  it('melaporkan langkah prosesnya', () => {
    const steps: string[] = [];
    analyzeText(chatText(100, GROUP), null, (step) => steps.push(step));
    expect(steps).toEqual(['parsing', 'counting']);
  });
});

describe('analyzeFile', () => {
  it('zip lengkap menghasilkan Stats dan nama grup dari nama file', async () => {
    const file = await zipFile('WhatsApp Chat - Geng Kos (1).zip', {
      '_chat.txt': chatText(120, GROUP),
    });
    const steps: string[] = [];
    const result = await analyzeFile(file, (step) => steps.push(step));
    expect(result.ok && result.groupName).toBe('Geng Kos');
    expect(result.ok && result.stats.totalMessages).toBe(120);
    expect(steps).toEqual(['reading', 'parsing', 'counting']);
  });

  it('nama grup diambil dari file di dalam zip kalau nama zip tidak dikenali', async () => {
    const file = await zipFile('unduhan.zip', {
      'Chat WhatsApp dengan Geng Kos.txt': chatText(120, GROUP),
    });
    const result = await analyzeFile(file);
    expect(result.ok && result.groupName).toBe('Geng Kos');
  });

  it('nama grup null kalau tidak ketemu di mana pun', async () => {
    const file = await zipFile('unduhan.zip', { '_chat.txt': chatText(120, GROUP) });
    const result = await analyzeFile(file);
    expect(result.ok).toBe(true);
    expect(result.ok && result.groupName).toBeNull();
  });

  it('menolak jenis file lain', async () => {
    const result = await analyzeFile(new File(['%PDF'], 'chat.pdf'));
    expect(result).toEqual({ ok: false, error: 'wrongType' });
  });

  it('zip rusak dianggap gagal dibuka', async () => {
    const result = await analyzeFile(new File(['bukan zip'], 'chat.zip'));
    expect(result).toEqual({ ok: false, error: 'readFailed' });
  });

  it('zip tanpa .txt dianggap bukan export WhatsApp', async () => {
    const file = await zipFile('foto.zip', { 'foto.jpg': 'xyz' });
    expect(await analyzeFile(file)).toEqual({ ok: false, error: 'notWhatsApp' });
  });
});
