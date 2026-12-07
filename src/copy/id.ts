/**
 * Semua teks yang dilihat user. Komponen tidak boleh menulis teks langsung.
 * Copy landing dan error diambil dari rencana.md bagian 8.
 */
export const copy = {
  app: {
    name: 'Rewrap',
  },
  landing: {
    title: 'Rewrap. Rekap seru buat grup WhatsApp kamu.',
    titleName: 'Rewrap.',
    titleTagline: 'Rekap seru buat grup WhatsApp kamu.',
    typing: 'Rewrap sedang mengetik',
    privacy:
      'Chat kamu diproses di HP atau laptopmu sendiri. Tidak ada yang kami kirim ke server, tidak ada yang kami simpan.',
    start: 'Mulai rekap',
    howTo: 'Cara export chat',
  },
  tutorial: {
    title: 'Cara export chat grup',
    intro: 'Export chat grupnya dulu dari HP, terus unggah filenya di sini.',
    platformLabel: 'Jenis HP',
    android: 'Android',
    iphone: 'iPhone',
    androidSteps: [
      'Buka grup yang mau direkap.',
      'Ketuk titik tiga di kanan atas, pilih Lainnya, lalu Ekspor chat.',
      'Pilih Tanpa media. Filenya jadi kecil dan cepat diproses.',
      'Simpan file .zip-nya ke HP, atau kirim ke laptop.',
    ],
    iphoneSteps: [
      'Buka grup yang mau direkap.',
      'Ketuk nama grup di bagian atas.',
      'Gulir ke bawah, pilih Ekspor Chat.',
      'Pilih Tanpa Media, lalu Simpan ke File.',
    ],
    zipNote: 'Rewrap bisa baca file .zip langsung, nggak perlu diekstrak.',
    upload: 'Unggah file',
    back: 'Kembali',
  },
  upload: {
    title: 'Unggah file export',
    hint: 'File .zip atau .txt hasil export chat grup.',
    pick: 'Pilih file',
    drop: 'atau tarik filenya ke sini',
    privacy: 'Filenya dibaca di perangkat ini saja.',
    noFileYet: 'Belum punya filenya?',
    seeHowTo: 'Lihat cara export',
    back: 'Kembali',
    progress: {
      reading: 'Membuka file…',
      parsing: 'Membaca chat…',
      counting: 'Menghitung…',
    },
    readyTitle: 'Rekapnya siap.',
    readySummary: (messages: string, group: string): string =>
      `${messages} pesan dari ${group} sudah dihitung.`,
    readySummaryNoName: (messages: string): string => `${messages} pesan sudah dihitung.`,
    groupNameLabel: 'Nama grupnya apa?',
    groupNameHint: 'Nama grup nggak ketemu di nama file. Ketik sendiri, ya.',
    groupNamePlaceholder: 'Misalnya: Geng Kos',
    another: 'Rekap grup lain',
  },
  duration: {
    minutes: (minutes: number): string => `${minutes} menit`,
    hours: (hours: number): string => `${hours} jam`,
    hoursMinutes: (hours: number, minutes: number): string => `${hours} jam ${minutes} menit`,
  },
  errors: {
    notWhatsApp: 'File ini kayaknya bukan export chat WhatsApp. Coba export ulang, ya.',
    notGroup: 'Rewrap baru bisa buat chat grup. Chat pribadi menyusul nanti.',
    tooFewMessages: 'Chatnya masih sedikit, belum banyak yang bisa direkap.',
    wrongType: 'Rewrap cuma bisa baca file .zip atau .txt.',
    readFailed: 'Filenya nggak bisa dibuka. Coba export ulang, ya.',
  },
} as const;
