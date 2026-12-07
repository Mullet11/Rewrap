import { copy } from '../../copy/id.ts';
import type { Stats } from '../../core/types.ts';
import { formatHour } from '../../format.ts';
import { Template } from '../Template.tsx';
import { Hero, Line, SlideBody, Strong } from './parts.tsx';

const text = copy.story.busiestTime;
/** Baris heatmap dimulai hari Senin. Angka = Date.getDay(). */
const ROW_ORDER = [1, 2, 3, 4, 5, 6, 0];
const HOUR_TICKS = [0, 6, 12, 18];

function Heatmap({ heatmap }: { heatmap: number[][] }) {
  const max = Math.max(1, ...heatmap.flat());
  return (
    <figure aria-label={text.heatmapLabel} className="mt-2">
      <div className="grid grid-cols-[2.25rem_1fr] gap-y-[3px]">
        {ROW_ORDER.map((day) => (
          <div key={day} className="contents">
            <span className="text-xs leading-none font-semibold opacity-75">
              {text.daysShort[day]}
            </span>
            <div className="grid grid-cols-24 gap-[2px]">
              {(heatmap[day] ?? []).map((count, hour) => (
                <span
                  key={hour}
                  className="aspect-square rounded-[2px] bg-sun"
                  style={{ opacity: count === 0 ? 0.08 : 0.2 + 0.8 * (count / max) }}
                />
              ))}
            </div>
          </div>
        ))}
        <span />
        <div aria-hidden="true" className="relative mt-1 h-4 text-xs opacity-75">
          {HOUR_TICKS.map((hour) => (
            <span key={hour} className="absolute" style={{ left: `${(hour / 24) * 100}%` }}>
              {hour}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

export function BusiestTimeSlide({ stats }: { stats: Stats }) {
  const hour = formatHour(stats.busiestHour);
  return (
    <SlideBody>
      <Hero as="p">{hour}</Hero>
      <Line>
        <Template
          text={text.line}
          values={{
            hour: <Strong>{hour}</Strong>,
            day: <Strong>{text.days[stats.busiestWeekday]}</Strong>,
          }}
        />
      </Line>
      <Heatmap heatmap={stats.heatmap} />
    </SlideBody>
  );
}
