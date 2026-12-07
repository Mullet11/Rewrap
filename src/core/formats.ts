/**
 * Pola dan penanda format export WhatsApp.
 * Tambahkan penanda baru di sini kalau menemukan variasi export yang belum dikenali.
 */

/** Karakter tak terlihat yang disisipkan WhatsApp. Dibuang sebelum parsing. */
export const INVISIBLE_CHARS = /[\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/**
 * Spasi khusus yang diganti spasi biasa. iOS memakai U+202F (narrow no-break space)
 * di antara jam dan AM/PM.
 */
export const SPECIAL_SPACES = /[\u00A0\u2007\u202F]/g;

/** Left-to-right mark. Di iPhone, pesan sistem dan media diawali karakter ini. */
export const LRM = '\u200E';

const DATE = String.raw`(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4}|\d{2})`;
const TIME = String.raw`(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?(?:\s?([AaPp])\.?\s?[Mm]\.?)?`;

/**
 * Pola awal baris pesan. Grup tangkapan selalu sama untuk semua pola:
 * 1 angka tanggal pertama, 2 angka tanggal kedua, 3 tahun,
 * 4 jam, 5 menit, 6 detik (opsional), 7 huruf A/P (opsional), 8 sisa baris.
 */
export const HEADER_PATTERNS: readonly RegExp[] = [
  // Android: "07/12/26 22.08 - Albin: halo" atau "12/7/26, 10:08 PM - Albin: halo"
  new RegExp(String.raw`^${DATE},?\s${TIME}\s[-\u2013]\s(.*)$`),
  // iPhone: "[07/12/26 22.08.15] Albin: halo" atau "[12/7/26, 10:08:15 PM] Albin: halo"
  new RegExp(String.raw`^\[${DATE},?\s${TIME}\]\s?(.*)$`),
];

/** Baris yang diawali pola mirip tanggal. Dipakai untuk menghitung baris yang gagal dikenali. */
export const DATE_LIKE_START = /^\[?\d{1,4}[/.-]\d{1,2}[/.-]\d{2,4}/;

/** Pemisah nama pengirim dan isi pesan. */
export const AUTHOR_SEPARATOR = ': ';

/** Nama pengirim lebih panjang dari ini dianggap bukan nama (kemungkinan pesan sistem). */
export const MAX_AUTHOR_LENGTH = 60;

/** Karakter yang tidak mungkin muncul di nama pengirim, tapi sering muncul di pesan sistem. */
export const NON_AUTHOR_CHARS = /["\u201C\u201D]/;

/**
 * Penanda pesan media. Dicocokkan dengan seluruh isi pesan (huruf kecil, tanpa titik di akhir).
 */
export const MEDIA_MARKERS: readonly string[] = [
  // Android
  '<media tidak disertakan>',
  '<media omitted>',
  // iPhone, bahasa Inggris
  'image omitted',
  'video omitted',
  'audio omitted',
  'sticker omitted',
  'gif omitted',
  'document omitted',
  'contact card omitted',
  // iPhone, bahasa Indonesia
  'gambar tidak disertakan',
  'video tidak disertakan',
  'audio tidak disertakan',
  'stiker tidak disertakan',
  'gif tidak disertakan',
  'dokumen tidak disertakan',
  'kartu kontak tidak disertakan',
];

/**
 * Penanda media yang boleh didahului teks lain. iPhone menulis dokumen sebagai
 * "Laporan.pdf • 3 pages document omitted".
 */
export const MEDIA_SUFFIX_MARKERS: readonly string[] = [
  'document omitted',
  'dokumen tidak disertakan',
];

/** Pola media lain, misalnya export iPhone yang menyertakan file. */
export const MEDIA_PATTERNS: readonly RegExp[] = [
  /^<(attached|terlampir): .+>$/i,
  // Android: penanda lain dalam kurung sudut, misalnya "<Video note omitted>" yang tetap
  // berbahasa Inggris di HP berbahasa Indonesia.
  /^<[^<>]+ (omitted|tidak disertakan)>$/i,
  // Android: file yang ikut di export, misalnya kartu kontak "Nama.vcf (file terlampir)".
  /^.+\.[a-z0-9]{1,5} \((file terlampir|file attached)\)$/i,
];

/** Penanda pesan yang dihapus. Dicocokkan seperti MEDIA_MARKERS. */
export const DELETED_MARKERS: readonly string[] = [
  'pesan ini telah dihapus',
  // Android bahasa Indonesia versi baru (ditemukan di sample asli).
  'pesan ini dihapus',
  'anda menghapus pesan ini',
  'this message was deleted',
  'you deleted this message',
];

/** Penanda pesan yang diedit. Dibuang dari isi pesan. */
export const EDITED_MARKERS: readonly RegExp[] = [
  /\s*<this message was edited>\s*$/i,
  /\s*<pesan ini diedit>\s*$/i,
];

/** Pola nama file export. Grup tangkapan 1 adalah nama grup. */
export const FILE_NAME_PATTERNS: readonly RegExp[] = [
  /^Chat WhatsApp dengan (.+)$/i,
  /^WhatsApp Chat with (.+)$/i,
  /^WhatsApp Chat - (.+)$/i,
];
