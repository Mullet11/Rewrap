/**
 * Kata yang diabaikan saat mencari kata favorit. Semua huruf kecil.
 * Daftar minimal dari rencana.md bagian 7, ditambah kata ganti, kata tanya,
 * dan kata fungsi bahasa Inggris yang sering muncul.
 */
// prettier-ignore
export const STOPWORDS: ReadonlySet<string> = new Set([
  // rencana.md: kata sambung baku
  'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'untuk', 'dengan', 'ada', 'juga',
  'karena', 'tapi', 'atau', 'sudah', 'akan', 'bisa',
  // rencana.md: slang chat
  'yg', 'aja', 'gak', 'ga', 'nggak', 'udah', 'sih', 'kok', 'dong', 'nih', 'tuh', 'deh',
  'kan', 'lah', 'lagi', 'mau', 'kalo', 'gitu', 'gimana', 'iya', 'ya', 'oke', 'ok',
  // tambahan: kata fungsi
  'tidak', 'enggak', 'engga', 'ngga', 'gk', 'tak', 'belum', 'blm', 'masih', 'jadi', 'kalau',
  'kalo', 'klo', 'kayak', 'kaya', 'sama', 'buat', 'pada', 'para', 'oleh', 'dalam', 'tadi',
  'nanti', 'emang', 'memang', 'banget', 'bgt', 'dah', 'pun', 'nya', 'biar', 'agar', 'saja',
  'lalu', 'terus', 'trus', 'sambil', 'saat', 'waktu', 'jika', 'bila', 'apa', 'apakah',
  'siapa', 'mana', 'kenapa', 'mengapa', 'bagaimana', 'kapan', 'begitu', 'gini', 'begini',
  'ayo', 'yuk', 'loh', 'lho', 'wah', 'kah', 'pas', 'aku', 'kamu', 'saya', 'gue', 'gua',
  'gw', 'lu', 'lo', 'elu', 'kita', 'kami', 'dia', 'mereka', 'anda', 'kalian', 'mu', 'ku',
  'tau', 'tahu', 'punya', 'semua', 'udh', 'sdh', 'dgn', 'utk', 'tp', 'krn', 'jg', 'aj',
  // tambahan setelah cek sample asli: partikel yang sering jadi kata favorit
  'nah', 'yah', 'mah', 'toh', 'kek', 'gini', 'tu', 'ni',
  // tambahan: bahasa Inggris
  'the', 'and', 'you', 'for', 'that', 'this', 'with', 'are', 'was', 'have', 'not', 'but',
  'just', 'what', 'your', 'from', 'they', 'will', 'can', 'its', 'all', 'yes', 'okay',
]);
