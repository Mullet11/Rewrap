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
