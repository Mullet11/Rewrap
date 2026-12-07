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
    watch: 'Tonton rekap',
  },
  /**
   * Copy slide dari rencana.md bagian 8. Placeholder {seperti_ini} diganti
   * komponen Template, supaya angka dan nama bisa diberi gaya sendiri.
   */
  story: {
    player: {
      prev: 'Slide sebelumnya',
      next: 'Slide berikutnya',
      close: 'Tutup rekap',
      progress: (current: number, total: number): string => `Slide ${current} dari ${total}`,
    },
    opening: {
      line: 'Rewrap untuk {group}',
      sub: 'Yuk lihat apa aja yang kejadian di grup ini.',
    },
    total: {
      line: '{total} pesan dalam {days} hari.',
      average: 'Rata-rata {average} pesan sehari.',
      mood: {
        busy: 'Grup ini nggak pernah tidur, ya.',
        steady: 'Ramainya pas, nggak bikin HP panas.',
        calm: 'Kalem, tapi tetap hidup.',
      },
    },
    topMembers: {
      title: 'Yang paling rajin ngetik',
      count: '{count} pesan',
      share: '{name} sendirian nyumbang {percent}% isi grup.',
    },
    busiestTime: {
      line: 'Grup paling ramai jam {hour}, apalagi hari {day}.',
      heatmapLabel: 'Jumlah pesan per hari dan jam',
      /** Indeks sama dengan Date.getDay(): 0 = Minggu. */
      days: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
      daysShort: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
    },
    busiestDate: {
      line: '{date}: {count} pesan dalam sehari.',
      sub: 'Ada apa sih hari itu?',
    },
    favorites: {
      word: 'Kata yang paling sering diketik: {word} ({count} kali)',
      emoji: 'Emoji andalan grup: {emoji}',
    },
    awards: {
      'raja-media': {
        title: 'Raja Media',
        line: '{name} kirim {count} foto, video, stiker, dan VN.',
        sub: 'Memori HP-nya aman, kan?',
      },
      begadang: {
        title: 'Si Paling Begadang',
        line: '{count} pesan dari {name} dikirim antara jam 12 malam sampai jam 4 pagi.',
        sub: 'Tidurnya kapan, Kak?',
      },
      'pembuka-obrolan': {
        title: 'Pembuka Obrolan',
        line: 'Tiap grup mulai sepi, {name} yang mancing duluan.',
        sub: 'Sudah {count} kali dia menghidupkan grup ini.',
      },
      'paling-wkwk': {
        title: 'Si Paling Wkwk',
        line: '{name} ketawa di chat sebanyak {count} kali.',
        sub: 'Entah memang lucu, entah cuma biar sopan.',
      },
      'tukang-hapus': {
        title: 'Tukang Hapus Pesan',
        line: '{name} menarik lagi {count} pesannya.',
        sub: 'Isinya apa, kita nggak akan pernah tahu.',
      },
      'paling-lama-membalas': {
        title: 'Paling Lama Membalas',
        line: 'Rata-rata {name} butuh {duration} buat bales chat.',
        sub: 'Telat sih, tapi akhirnya bales juga.',
      },
    },
    closing: {
      line: 'Makasih udah ramai bareng di {group}.',
      sub: 'Simpan kartunya, terus pamerin di story.',
      replay: 'Lihat lagi',
      another: 'Rekap grup lain',
    },
  },
  share: {
    save: 'Simpan gambar',
    saving: 'Lagi bikin gambar…',
    saved: 'Gambar tersimpan',
    failed: 'Gambarnya gagal dibuat. Coba lagi, ya.',
  },
  card: {
    brand: 'Rewrap.',
    messages: 'pesan dalam {days} hari',
    topMembers: 'Paling rajin ngetik',
    busiestHour: 'Paling ramai jam {hour}',
  },
  summary: {
    title: 'Rekap {group}',
    back: 'Kembali',
    previewLabel: 'Kartu share yang akan disimpan',
    replay: 'Tonton lagi',
    another: 'Rekap grup lain',
    numbersTitle: 'Semua angkanya',
    total: 'Total pesan',
    range: 'Rentang waktu',
    rangeValue: '{from} sampai {to} ({days} hari)',
    activeDays: 'Hari aktif',
    activeDaysValue: '{days} hari',
    average: 'Rata-rata sehari',
    averageValue: '{average} pesan',
    busiestHour: 'Jam paling ramai',
    busiestDay: 'Hari paling ramai',
    busiestDate: 'Tanggal paling heboh',
    busiestDateValue: '{date}, {count} pesan',
    topWord: 'Kata favorit',
    topWordValue: '{word} ({count} kali)',
    topEmoji: 'Emoji favorit',
    topMembers: 'Paling rajin ngetik',
    memberValue: '{count} pesan, {percent}%',
    awardsTitle: 'Award',
    noAwards: 'Belum ada yang memenuhi syarat award.',
    awardValues: {
      'raja-media': '{count} media',
      begadang: '{count} pesan tengah malam',
      'pembuka-obrolan': '{count} kali buka obrolan',
      'paling-wkwk': '{count} kali ketawa',
      'tukang-hapus': '{count} pesan dihapus',
      'paling-lama-membalas': '{duration} per balasan',
    },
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
