/**
 * Semua teks yang dilihat user. Komponen tidak boleh menulis teks langsung.
 * Copy diambil dari rencana.md bagian 8.
 */
export const copy = {
  app: {
    name: 'Rewrap',
  },
  landing: {
    title: 'Rewrap. Rekap seru buat grup WhatsApp kamu.',
    privacy:
      'Chat kamu diproses di HP atau laptopmu sendiri. Tidak ada yang kami kirim ke server, tidak ada yang kami simpan.',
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
  },
} as const;
