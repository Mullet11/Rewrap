import { extractGroupName, parseChat } from './parser.ts';
import { computeStats } from './stats.ts';
import type { Stats } from './types.ts';
import { ExportReadError, readExport, type NamedBlob } from './unzip.ts';

/** Batas dari rencana.md bagian 8. */
export const MIN_MEMBERS = 3;
export const MIN_MESSAGES = 100;

export type AnalysisErrorCode =
  'wrongType' | 'readFailed' | 'notWhatsApp' | 'notGroup' | 'tooFewMessages';

export type AnalysisStep = 'reading' | 'parsing' | 'counting';

export type AnalysisResult =
  { ok: true; stats: Stats; groupName: string | null } | { ok: false; error: AnalysisErrorCode };

/** Teks export jadi Stats, lengkap dengan pengecekan grup dan jumlah pesan. */
export function analyzeText(
  text: string,
  groupName: string | null,
  onStep: (step: AnalysisStep) => void = () => {},
): AnalysisResult {
  onStep('parsing');
  const { messages } = parseChat(text);
  onStep('counting');
  const stats = computeStats(messages);
  if (!stats) return { ok: false, error: 'notWhatsApp' };
  if (stats.memberCount < MIN_MEMBERS) return { ok: false, error: 'notGroup' };
  if (stats.totalMessages < MIN_MESSAGES) return { ok: false, error: 'tooFewMessages' };
  return { ok: true, stats, groupName };
}

/** Alur lengkap dari file yang diunggah sampai Stats. Dipakai di dalam worker. */
export async function analyzeFile(
  file: NamedBlob,
  onStep: (step: AnalysisStep) => void = () => {},
): Promise<AnalysisResult> {
  onStep('reading');
  try {
    const { text, innerName } = await readExport(file);
    const groupName =
      extractGroupName(file.name) ?? (innerName ? extractGroupName(innerName) : null);
    return analyzeText(text, groupName, onStep);
  } catch (error) {
    if (error instanceof ExportReadError) {
      return { ok: false, error: error.code === 'noChatFile' ? 'notWhatsApp' : error.code };
    }
    return { ok: false, error: 'readFailed' };
  }
}
