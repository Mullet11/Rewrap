import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseChat } from '../src/core/parser.ts';
import { computeStats, extractEmojis, extractWords } from '../src/core/stats.ts';
import type { Stats } from '../src/core/types.ts';
import { at, conversation, msg, MINUTE } from './helpers.ts';

const fixture = (name: string): string =>
  readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8');

function mustCompute(...args: Parameters<typeof computeStats>): Stats {
  const stats = computeStats(...args);
  if (!stats) throw new Error('computeStats mengembalikan null');
  return stats;
}

/**
 * stats-small.txt dihitung manual:
 * - 10 baris, 1 pesan sistem, jadi 9 pesan anggota
 * - Albin 3, Budi 3, Citra 2, Dodi 1. Albin mencapai 3 lebih dulu (pesan ke-9 vs ke-10)
 * - 1 Des (Senin) 4 pesan, 3 Des (Rabu) 4 pesan, 5 Des (Jumat) 1 pesan
 * - jam 08: 3 pesan, jam 21: 5 pesan, jam 23: 1 pesan
 * - futsal 4 kali (yang di dalam link tidak dihitung), lapangan 3, jam 2
 * - 😂 3 kali, 👍 2 kali (👍🏽 digabung), ❤ 1 kali
 */
describe('statistik umum dari stats-small.txt', () => {
  const stats = mustCompute(parseChat(fixture('stats-small.txt')).messages);

  it('total pesan tanpa pesan sistem', () => {
    expect(stats.totalMessages).toBe(9);
    expect(stats.memberCount).toBe(4);
  });

  it('rentang waktu, hari aktif, dan rata-rata', () => {
    expect(stats.firstMessageAt).toEqual(at('2025-12-01 08:00'));
    expect(stats.lastMessageAt).toEqual(at('2025-12-05 23:00'));
    expect(stats.daySpan).toBe(5);
    expect(stats.activeDays).toBe(3);
    expect(stats.averagePerDay).toBeCloseTo(1.8);
  });

  it('top anggota urut jumlah, seri dimenangkan yang lebih dulu mencapai angkanya', () => {
    expect(stats.topMembers.map((m) => [m.name, m.count])).toEqual([
      ['Albin', 3],
      ['Budi', 3],
      ['Citra', 2],
      ['Dodi', 1],
    ]);
    expect(stats.topMembers[0]?.percent).toBeCloseTo(33.333, 2);
    expect(stats.topMembers[3]?.percent).toBeCloseTo(11.111, 2);
  });

  it('jam dan hari tersibuk', () => {
    expect(stats.busiestHour).toBe(21);
    // Senin dan Rabu sama-sama 4, Senin lebih dulu sampai 4.
    expect(stats.busiestWeekday).toBe(1);
  });

  it('heatmap 7 x 24', () => {
    expect(stats.heatmap).toHaveLength(7);
    for (const row of stats.heatmap) expect(row).toHaveLength(24);
    expect(stats.heatmap[1]?.[8]).toBe(3);
    expect(stats.heatmap[1]?.[21]).toBe(1);
    expect(stats.heatmap[3]?.[21]).toBe(4);
    expect(stats.heatmap[5]?.[23]).toBe(1);
    const sum = stats.heatmap.flat().reduce((a, b) => a + b, 0);
    expect(sum).toBe(9);
  });

  it('tanggal paling heboh', () => {
    expect(stats.busiestDate).toEqual({ date: at('2025-12-01 00:00'), count: 4 });
  });

  it('kata favorit', () => {
    expect(stats.topWord).toEqual({ word: 'futsal', count: 4 });
  });

  it('emoji favorit', () => {
    expect(stats.topEmoji).toEqual({ emoji: '😂', count: 3 });
  });

  it('belum ada award karena chatnya terlalu kecil', () => {
    expect(stats.awards).toEqual([]);
  });
});

describe('extractWords', () => {
  it('huruf kecil, buang tanda baca, angka, link, stopword, kata pendek, dan tawa', () => {
    expect(
      extractWords('Besok RAPAT, jam 7! cek www.contoh.id ya wkwkwk hahaha 2025 kopi123 yg ok'),
    ).toEqual(['besok', 'rapat', 'jam', 'cek', 'kopi']);
  });

  it('kata berhuruf non-Latin tetap dihitung', () => {
    expect(extractWords('café naïve')).toEqual(['café', 'naïve']);
  });
});

describe('extractEmojis', () => {
  it('menggabungkan variasi warna kulit dan variation selector', () => {
    expect(extractEmojis('👍🏽 mantap 👍 ❤️ ❤')).toEqual(['👍', '👍', '❤', '❤']);
  });

  it('emoji gabungan dihitung satu', () => {
    expect(extractEmojis('👨‍👩‍👧')).toHaveLength(1);
  });

  it('teks tanpa emoji', () => {
    expect(extractEmojis('halo semua')).toEqual([]);
  });
});

describe('aturan lain', () => {
  it('null kalau tidak ada pesan dari anggota', () => {
    expect(computeStats([])).toBeNull();
    expect(computeStats([msg(at('2025-12-01 08:00'), null, 'system')])).toBeNull();
  });

  it('kata dan emoji hanya diambil dari pesan teks', () => {
    const stats = mustCompute([
      msg(at('2025-12-01 08:00'), 'Albin', 'media', '<Media omitted>'),
      msg(at('2025-12-01 08:01'), 'Albin', 'deleted', 'This message was deleted'),
      msg(at('2025-12-01 08:02'), 'Budi', 'text', 'nasi goreng'),
    ]);
    expect(stats.topWord).toEqual({ word: 'nasi', count: 1 });
    expect(stats.topEmoji).toBeNull();
  });

  it('kata yang seri dimenangkan yang lebih dulu mencapai jumlahnya', () => {
    const stats = mustCompute([
      msg(at('2025-12-01 08:00'), 'Albin', 'text', 'kopi teh'),
      msg(at('2025-12-01 08:01'), 'Budi', 'text', 'teh kopi'),
    ]);
    // kopi mencapai 2 di urutan ke-4, teh mencapai 2 di urutan ke-3.
    expect(stats.topWord).toEqual({ word: 'teh', count: 2 });
  });

  it('rentang hari dihitung per tanggal kalender, termasuk lintas bulan', () => {
    const stats = mustCompute([
      msg(at('2025-11-30 23:59'), 'Albin'),
      msg(at('2025-12-01 00:01'), 'Budi'),
    ]);
    expect(stats.daySpan).toBe(2);
    expect(stats.averagePerDay).toBe(1);
  });

  it('top anggota maksimal 5', () => {
    const steps = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(
      (name) => [name, MINUTE] as [string, number],
    );
    const stats = mustCompute(conversation(at('2025-12-01 08:00'), steps));
    expect(stats.memberCount).toBe(7);
    expect(stats.topMembers).toHaveLength(5);
  });
});
