import JSZip from 'jszip';

export type ReadErrorCode = 'wrongType' | 'readFailed' | 'noChatFile';

export class ExportReadError extends Error {
  readonly code: ReadErrorCode;

  constructor(code: ReadErrorCode) {
    super(code);
    this.name = 'ExportReadError';
    this.code = code;
  }
}

export interface ChatFile {
  text: string;
  /** Nama file .txt di dalam zip, null kalau yang diunggah langsung .txt. */
  innerName: string | null;
}

/** File cukup punya nama dan isi. File dari input browser memenuhi ini. */
export type NamedBlob = Blob & { readonly name: string };

function baseName(path: string): string {
  return (path.split('/').pop() ?? path).replace(/\.[^.]+$/, '');
}

/** Pilih file chat di dalam zip: _chat.txt, lalu yang namanya mirip nama zip, lalu .txt pertama. */
export function pickChatEntry(entryNames: readonly string[], zipName: string): string | null {
  const candidates = entryNames.filter(
    (name) => /\.txt$/i.test(name) && !name.startsWith('__MACOSX/'),
  );
  const zipBase = baseName(zipName).toLowerCase();
  return (
    candidates.find((name) => baseName(name).toLowerCase() === '_chat') ??
    candidates.find((name) => baseName(name).toLowerCase() === zipBase) ??
    candidates[0] ??
    null
  );
}

/** Baca .zip atau .txt hasil export jadi string. File lain di dalam zip diabaikan. */
export async function readExport(file: NamedBlob): Promise<ChatFile> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.txt')) {
    try {
      return { text: await file.text(), innerName: null };
    } catch {
      throw new ExportReadError('readFailed');
    }
  }

  if (!lower.endsWith('.zip')) throw new ExportReadError('wrongType');

  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new ExportReadError('readFailed');
  }

  const entryNames = Object.values(zip.files)
    .filter((entry) => !entry.dir)
    .map((entry) => entry.name);
  const chosen = pickChatEntry(entryNames, file.name);
  const entry = chosen ? zip.file(chosen) : null;
  if (!chosen || !entry) throw new ExportReadError('noChatFile');

  try {
    return { text: await entry.async('string'), innerName: chosen };
  } catch {
    throw new ExportReadError('readFailed');
  }
}
