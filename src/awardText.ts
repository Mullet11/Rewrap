import { copy } from './copy/id.ts';
import { formatDuration } from './core/awards.ts';
import type { Award } from './core/types.ts';
import { fillTemplate, formatNumber } from './format.ts';

/** Nilai award dalam kalimat pendek, misalnya "176 media" atau "1 jam 5 menit per balasan". */
export function awardValueText(award: Award): string {
  return fillTemplate(copy.summary.awardValues[award.id], {
    count: formatNumber(award.value),
    duration: formatDuration(award.value),
  });
}
