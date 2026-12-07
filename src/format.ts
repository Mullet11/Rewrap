/** Format angka dan tanggal untuk tampilan, mengikuti kebiasaan Indonesia. */

const integer = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
const longDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatNumber(value: number): string {
  return integer.format(value);
}

/** Rata-rata: satu angka di belakang koma kalau di bawah 10, misalnya 1,8. */
export function formatAverage(value: number): string {
  return value < 10 ? oneDecimal.format(value) : integer.format(value);
}

/** Persen dibulatkan. Di bawah 1% ditulis dengan satu desimal supaya tidak jadi 0. */
export function formatPercent(value: number): string {
  return value < 1 ? oneDecimal.format(value) : integer.format(value);
}

export function formatDate(date: Date): string {
  return longDate.format(date);
}

/** Jam dalam format 24 jam bertitik, misalnya 21.00. */
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}.00`;
}

/** Isi placeholder {seperti_ini} dengan teks biasa. Placeholder tanpa nilai dibiarkan. */
export function fillTemplate(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}
