import { copy } from '../../copy/id.ts';
import { formatDuration } from '../../core/awards.ts';
import type { Award } from '../../core/types.ts';
import { CountUp } from '../CountUp.tsx';
import { Template } from '../Template.tsx';
import { Hero, Line, SlideBody, Strong, Sticker, Sub } from './parts.tsx';

export function AwardSlide({ award }: { award: Award }) {
  const text = copy.story.awards[award.id];
  const values = {
    name: (end: string) => (
      <Hero size={award.winner.length > 12 ? 'md' : 'lg'}>
        {award.winner}
        {end}
      </Hero>
    ),
    count: (
      <Strong>
        <CountUp value={award.value} />
      </Strong>
    ),
    duration: <Strong>{formatDuration(award.value)}</Strong>,
  };
  return (
    <SlideBody>
      <Sticker>{text.title}</Sticker>
      <Line>
        <Template text={text.line} values={values} />
      </Line>
      <Sub>
        <Template text={text.sub} values={values} />
      </Sub>
    </SlideBody>
  );
}
