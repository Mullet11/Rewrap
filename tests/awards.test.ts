import { describe, expect, it } from 'vitest';
import { computeAwards, formatDuration, isLaughter } from '../src/core/awards.ts';
import { computeStats } from '../src/core/stats.ts';
import type { AwardId, Message } from '../src/core/types.ts';
import { at, conversation, HOUR, MINUTE, msg, repeat, type Step } from './helpers.ts';

const START = at('2025-12-01 10:00');

function award(messages: Message[], id: AwardId) {
  return computeAwards(messages).find((a) => a.id === id) ?? null;
}

describe('Raja Media', () => {
  it('pemenang dengan media terbanyak, minimal 10', () => {
    const messages = conversation(START, [
      ...repeat(12, [['Budi', MINUTE, 'media']]),
      ...repeat(11, [['Citra', MINUTE, 'media']]),
      ...repeat(5, [['Albin', MINUTE, 'text']]),
    ]);
    expect(award(messages, 'raja-media')).toEqual({ id: 'raja-media', winner: 'Budi', value: 12 });
  });

  it('dilewati kalau tidak ada yang mencapai 10', () => {
    const messages = conversation(START, repeat(9, [['Albin', MINUTE, 'media']]));
    expect(award(messages, 'raja-media')).toBeNull();
  });

  it('seri dimenangkan yang lebih dulu mencapai angkanya', () => {
    const messages = conversation(START, [
      ...repeat(11, [['Budi', MINUTE, 'media']]),
      ...repeat(12, [['Citra', MINUTE, 'media']]),
      ['Budi', MINUTE, 'media'],
    ]);
    expect(award(messages, 'raja-media')?.winner).toBe('Citra');
  });
});

describe('Si Paling Begadang', () => {
  it('menghitung pesan jam 00.00 sampai 03.59 saja', () => {
    const late = [
      '00:00',
      '00:30',
      '01:00',
      '01:30',
      '02:00',
      '02:30',
      '03:00',
      '03:30',
      '03:58',
      '03:59',
    ];
    const messages: Message[] = [
      ...late.map((time) => msg(at(`2025-12-02 ${time}`), 'Albin')),
      ...['01:00', '01:10', '01:20', '01:30', '01:40', '01:50', '02:00', '02:10', '02:20'].map(
        (time) => msg(at(`2025-12-03 ${time}`), 'Budi'),
      ),
      ...['04:00', '04:01', '23:59'].map((time) => msg(at(`2025-12-04 ${time}`), 'Budi')),
    ];
    expect(award(messages, 'begadang')).toEqual({ id: 'begadang', winner: 'Albin', value: 10 });
  });

  it('jam 04.00 tidak dihitung', () => {
    const messages = [
      ...Array.from({ length: 9 }, (_, i) => msg(at(`2025-12-02 01:${10 + i}`), 'Albin')),
      msg(at('2025-12-02 04:00'), 'Albin'),
    ];
    expect(award(messages, 'begadang')).toBeNull();
  });
});

describe('Pembuka Obrolan', () => {
  it('menghitung pesan pertama setelah sepi minimal 3 jam', () => {
    const messages = conversation(START, [
      ['Albin', 0], // pesan pertama chat, bukan pembuka
      ...repeat(5, [
        ['Albin', 3 * HOUR], // tepat 3 jam, dihitung
        ['Budi', MINUTE],
      ]),
      ['Budi', 3 * HOUR - MINUTE], // 2 jam 59 menit, tidak dihitung
      ['Budi', 4 * HOUR], // dihitung, tapi Budi cuma 1
    ]);
    expect(award(messages, 'pembuka-obrolan')).toEqual({
      id: 'pembuka-obrolan',
      winner: 'Albin',
      value: 5,
    });
  });

  it('pesan sistem tidak memutus atau memulai sepi', () => {
    const messages = conversation(START, [['Albin', 0], ...repeat(5, [['Budi', 4 * HOUR]])]);
    // Sisipkan pesan sistem di tengah jeda. Jeda antar pesan anggota tetap 4 jam.
    const withSystem = messages.flatMap((m) => [
      m,
      msg(new Date(m.timestamp.getTime() + 2 * HOUR), null, 'system', 'Albin menambahkan Citra'),
    ]);
    expect(award(withSystem, 'pembuka-obrolan')).toEqual({
      id: 'pembuka-obrolan',
      winner: 'Budi',
      value: 5,
    });
  });

  it('dilewati kalau kurang dari 5 kali', () => {
    const messages = conversation(START, [['Albin', 0], ...repeat(4, [['Albin', 5 * HOUR]])]);
    expect(award(messages, 'pembuka-obrolan')).toBeNull();
  });
});

describe('Si Paling Wkwk', () => {
  it('mengenali variasi tawa sesuai pola rencana', () => {
    const laughs = [
      'wkwk',
      'WKWKWK',
      'wkwkwkk',
      'wkwkw',
      'hahaha',
      'haha',
      'HAHAHAH',
      'awokawok',
      'awokawokawok',
      'aduh wkwk lucu',
    ];
    for (const text of laughs) expect(isLaughter(text), text).toBe(true);
    for (const text of ['ha', 'awkward', 'hehe', 'kwkw', 'wakwaw']) {
      expect(isLaughter(text), text).toBe(false);
    }
  });

  it('pemenang dengan pesan tawa terbanyak, minimal 10, hanya pesan teks', () => {
    const steps: Step[] = [
      ...[
        'wkwk',
        'WKWKWK',
        'wkwkwkk',
        'wkwkw',
        'hahaha',
        'haha',
        'HAHAHAH',
        'awokawok',
        'awokawokawok',
        'aduh wkwk lucu',
      ].map((text): Step => ['Citra', MINUTE, 'text', text]),
      ...repeat(9, [['Budi', MINUTE, 'text', 'wkwkwk']]),
      ['Budi', MINUTE, 'text', 'hehe'],
      ['Budi', MINUTE, 'deleted', 'wkwk'],
    ];
    expect(award(conversation(START, steps), 'paling-wkwk')).toEqual({
      id: 'paling-wkwk',
      winner: 'Citra',
      value: 10,
    });
  });

  it('dilewati kalau kurang dari 10', () => {
    const messages = conversation(START, repeat(9, [['Budi', MINUTE, 'text', 'wkwk']]));
    expect(award(messages, 'paling-wkwk')).toBeNull();
  });
});

describe('Tukang Hapus Pesan', () => {
  it('minimal 3 pesan dihapus', () => {
    const three = conversation(START, [
      ...repeat(3, [['Dodi', MINUTE, 'deleted']]),
      ...repeat(2, [['Albin', MINUTE, 'deleted']]),
    ]);
    expect(award(three, 'tukang-hapus')).toEqual({ id: 'tukang-hapus', winner: 'Dodi', value: 3 });

    const two = conversation(START, repeat(2, [['Dodi', MINUTE, 'deleted']]));
    expect(award(two, 'tukang-hapus')).toBeNull();
  });
});

describe('Paling Lama Membalas', () => {
  it('median waktu balas tertinggi', () => {
    const messages = conversation(START, [
      ['Albin', 0],
      ...repeat(21, [
        ['Budi', 2 * HOUR],
        ['Albin', 30 * MINUTE],
      ]),
    ]);
    expect(award(messages, 'paling-lama-membalas')).toEqual({
      id: 'paling-lama-membalas',
      winner: 'Budi',
      value: 2 * HOUR,
    });
  });

  it('mengabaikan jeda 12 jam ke atas dan pesan beruntun dari orang yang sama', () => {
    const messages = conversation(START, [
      ['Albin', 0],
      ...repeat(20, [
        ['Citra', 10 * MINUTE], // balasan, dihitung
        ['Citra', MINUTE], // didahului pesannya sendiri, tidak dihitung
        ['Albin', 13 * HOUR], // jeda >= 12 jam, tidak dihitung
      ]),
    ]);
    // Kalau aturan ini bocor, Albin menang dengan 13 jam atau median Citra turun.
    expect(award(messages, 'paling-lama-membalas')).toEqual({
      id: 'paling-lama-membalas',
      winner: 'Citra',
      value: 10 * MINUTE,
    });
  });

  it('jeda tepat 12 jam tidak dihitung, 11 jam 59 menit dihitung', () => {
    const under = conversation(START, [
      ['Albin', 0],
      ...repeat(20, [
        ['Budi', 12 * HOUR - MINUTE],
        ['Albin', 0],
      ]),
    ]);
    expect(award(under, 'paling-lama-membalas')?.winner).toBe('Budi');

    const exact = conversation(START, [
      ['Albin', 0],
      ...repeat(20, [
        ['Budi', 12 * HOUR],
        ['Albin', 0],
      ]),
    ]);
    // Budi tidak punya balasan yang sah. Albin membalas dengan jeda 0 sebanyak 20 kali.
    expect(award(exact, 'paling-lama-membalas')).toEqual({
      id: 'paling-lama-membalas',
      winner: 'Albin',
      value: 0,
    });
  });

  it('memakai median, bukan rata-rata', () => {
    // Budi: 19 balasan 10 menit + 2 balasan 11 jam. Median 10 menit, rata-rata sekitar 1 jam.
    // Albin: 21 balasan 30 menit.
    const steps: Step[] = [['Albin', 0]];
    for (let i = 0; i < 21; i += 1) {
      steps.push(['Budi', i < 2 ? 11 * HOUR : 10 * MINUTE], ['Albin', 30 * MINUTE]);
    }
    expect(award(conversation(START, steps), 'paling-lama-membalas')).toEqual({
      id: 'paling-lama-membalas',
      winner: 'Albin',
      value: 30 * MINUTE,
    });
  });

  it('seri dimenangkan yang lebih dulu mencapai 20 balasan', () => {
    const messages = conversation(START, [
      ['Albin', 0],
      ...repeat(20, [
        ['Budi', 30 * MINUTE],
        ['Albin', 30 * MINUTE],
      ]),
    ]);
    expect(award(messages, 'paling-lama-membalas')?.winner).toBe('Budi');
  });

  it('dilewati kalau tidak ada yang punya 20 balasan', () => {
    const messages = conversation(START, [
      ['Albin', 0],
      ...repeat(19, [
        ['Budi', HOUR],
        ['Albin', HOUR],
      ]),
    ]);
    expect(award(messages, 'paling-lama-membalas')).toBeNull();
  });
});

describe('computeAwards', () => {
  it('urutan award mengikuti rencana dan masuk ke Stats', () => {
    const steps: Step[] = [
      ['Albin', 0],
      ...repeat(10, [['Budi', MINUTE, 'media']]),
      ...repeat(10, [['Citra', MINUTE, 'text', 'wkwk']]),
      ...repeat(3, [['Dodi', MINUTE, 'deleted']]),
    ];
    const messages = conversation(START, steps);
    const stats = computeStats(messages);
    expect(stats?.awards.map((a) => a.id)).toEqual(['raja-media', 'paling-wkwk', 'tukang-hapus']);
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '1 menit'],
    [45 * 1000, '1 menit'],
    [30 * MINUTE, '30 menit'],
    [59 * MINUTE + 29 * 1000, '59 menit'],
    [59 * MINUTE + 30 * 1000, '1 jam'],
    [90 * MINUTE, '1 jam 30 menit'],
    [2 * HOUR, '2 jam'],
    [2 * HOUR + 5 * MINUTE, '2 jam 5 menit'],
  ])('%i ms menjadi %s', (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });
});
