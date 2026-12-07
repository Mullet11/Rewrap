import { copy } from '../../copy/id.ts';
import { averageMood } from '../../core/slides.ts';
import type { Stats } from '../../core/types.ts';
import { formatAverage, formatNumber } from '../../format.ts';
import { CountUp } from '../CountUp.tsx';
import { Template } from '../Template.tsx';
import { Hero, Line, SlideBody, Strong, Sub } from './parts.tsx';

const text = copy.story.total;

export function TotalSlide({ stats }: { stats: Stats }) {
  return (
    <SlideBody>
      <Line>
        <Template
          text={text.line}
          values={{
            total: (
              <Hero>
                <CountUp value={stats.totalMessages} />
              </Hero>
            ),
            days: <Strong>{formatNumber(stats.daySpan)}</Strong>,
          }}
        />
      </Line>
      <Sub>
        <Template
          text={text.average}
          values={{ average: <Strong>{formatAverage(stats.averagePerDay)}</Strong> }}
        />{' '}
        {text.mood[averageMood(stats.averagePerDay)]}
      </Sub>
    </SlideBody>
  );
}
