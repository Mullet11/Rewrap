export type MessageType = 'text' | 'media' | 'deleted' | 'system';

export interface Message {
  timestamp: Date;
  /** null untuk pesan sistem */
  author: string | null;
  text: string;
  type: MessageType;
}

/** Urutan angka tanggal di file export: hari dulu (DMY) atau bulan dulu (MDY). */
export type DateOrder = 'DMY' | 'MDY';

export interface ParseResult {
  messages: Message[];
  dateOrder: DateOrder;
  /** Jumlah baris (tidak kosong) di file. */
  totalLines: number;
  /**
   * Baris yang gagal dikenali: baris sebelum pesan pertama, atau baris yang
   * diawali pola mirip tanggal tapi tidak cocok dengan format mana pun.
   */
  unrecognizedLines: number;
  /** Nomor baris (mulai dari 1) yang gagal dikenali, maksimal 50, untuk debug. */
  unrecognizedLineNumbers: number[];
}

export type AwardId =
  | 'raja-media'
  | 'begadang'
  | 'pembuka-obrolan'
  | 'paling-wkwk'
  | 'tukang-hapus'
  | 'paling-lama-membalas';

export interface Award {
  id: AwardId;
  winner: string;
  /** Jumlah kejadian, kecuali paling-lama-membalas: median waktu balas dalam milidetik. */
  value: number;
}

export interface MemberStat {
  name: string;
  count: number;
  /** 0 sampai 100, belum dibulatkan. */
  percent: number;
}

export interface Stats {
  totalMessages: number;
  memberCount: number;
  firstMessageAt: Date;
  lastMessageAt: Date;
  /** Jumlah hari kalender dari pesan pertama sampai terakhir, termasuk keduanya. */
  daySpan: number;
  activeDays: number;
  averagePerDay: number;
  topMembers: MemberStat[];
  /** 0 sampai 23 */
  busiestHour: number;
  /** 0 = Minggu sampai 6 = Sabtu, sama dengan Date.getDay() */
  busiestWeekday: number;
  /** heatmap[hari][jam], 7 x 24 */
  heatmap: number[][];
  /** date berisi tengah malam waktu lokal pada tanggal itu. */
  busiestDate: { date: Date; count: number };
  topWord: { word: string; count: number } | null;
  topEmoji: { emoji: string; count: number } | null;
  /** Hanya award yang punya pemenang, urut sesuai rencana. */
  awards: Award[];
}
