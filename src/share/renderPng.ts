import { toPng } from 'html-to-image';
import latinExt from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-ext-standard-normal.woff2?inline';
import latin from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2?inline';
import vietnamese from '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-vietnamese-standard-normal.woff2?inline';
import { CARD_HEIGHT, CARD_WIDTH } from '../core/share.ts';

/**
 * html-to-image biasanya mengambil ulang file font lewat fetch supaya bisa ditanam di
 * gambar. Itu request jaringan setelah halaman termuat, jadi font diberikan langsung
 * sebagai data URL yang sudah ada di bundle. Rentang huruf sama dengan standard.css
 * dari @fontsource-variable/bricolage-grotesque.
 */
const FACES: Array<[src: string, range: string]> = [
  [
    vietnamese,
    'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB',
  ],
  [
    latinExt,
    'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
  ],
  [
    latin,
    'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  ],
];

const FONT_EMBED_CSS = FACES.map(
  ([src, range]) => `@font-face {
  font-family: 'Bricolage Grotesque Variable';
  font-style: normal;
  font-display: block;
  font-weight: 200 800;
  font-stretch: 75% 100%;
  src: url(${src}) format('woff2-variations');
  unicode-range: ${range};
}`,
).join('\n');

/** Ubah elemen kartu jadi PNG 1080 x 1920 dalam bentuk data URL. */
export async function renderCardPng(node: HTMLElement): Promise<string> {
  await document.fonts.ready;
  return toPng(node, {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    pixelRatio: 1,
    fontEmbedCSS: FONT_EMBED_CSS,
    cacheBust: false,
  });
}

/** Unduh data URL sebagai file. Tidak ada request jaringan karena datanya sudah di memori. */
export function downloadDataUrl(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
}
