/**
 * Font dipecah per rentang huruf (latin, latin-ext, vietnamese) dan browser baru
 * mengambil satu bagian saat huruf dari rentang itu tampil. Nama grup atau anggota
 * dengan huruf seperti "ā" bisa memicu request font di tengah pemrosesan chat.
 * Komponen ini merender satu huruf dari tiap rentang secara tak terlihat,
 * supaya semua bagian font termuat bersama halaman. Ini bukan teks UI.
 */
const SAMPLE_CHARACTERS = String.fromCharCode(0x61, 0x101, 0x1ea1);

export function FontWarmup() {
  return (
    <span aria-hidden="true" className="pointer-events-none fixed -left-[9999px] font-sans">
      <span className="font-normal">{SAMPLE_CHARACTERS}</span>
      <span className="font-extrabold">{SAMPLE_CHARACTERS}</span>
    </span>
  );
}
