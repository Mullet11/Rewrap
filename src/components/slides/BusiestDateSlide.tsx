import { copy } from '../../copy/id.ts';
import type { Stats } from '../../core/types.ts';
import { formatDate } from '../../format.ts';
import { CountUp } from '../CountUp.tsx';
import { Template } from '../Template.tsx';
import { Hero, Line, SlideBody, Strong, Sub } from './parts.tsx';

const text = copy.story.busiestDate;

export function BusiestDateSlide({ stats }: { stats: Stats }) {
  return (
    <SlideBody>
      <Line>
        <Template
          text={text.line}
          values={{
            date: <Strong>{formatDate(stats.busiestDate.date)}</Strong>,
            count: (
              <Hero>
                <CountUp value={stats.busiestDate.count} />
              </Hero>
            ),
          }}
        />
      </Line>
      <Sub>{text.sub}</Sub>
    </SlideBody>
  );
}
