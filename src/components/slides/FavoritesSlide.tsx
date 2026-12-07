import { copy } from '../../copy/id.ts';
import type { Stats } from '../../core/types.ts';
import { formatNumber } from '../../format.ts';
import { Template } from '../Template.tsx';
import { Hero, Line, SlideBody } from './parts.tsx';

const text = copy.story.favorites;

export function FavoritesSlide({ stats }: { stats: Stats }) {
  const { topWord, topEmoji } = stats;
  return (
    <SlideBody>
      {topWord && (
        <Line>
          <Template
            text={text.word}
            values={{
              word: (end: string) => (
                <Hero size={topWord.word.length > 9 ? 'md' : 'lg'}>
                  {topWord.word}
                  {end}
                </Hero>
              ),
              count: formatNumber(topWord.count),
            }}
          />
        </Line>
      )}
      {topEmoji && (
        <Line>
          <Template
            text={text.emoji}
            values={{
              emoji: (
                <span className="mt-2 block text-[5.5rem] leading-none">{topEmoji.emoji}</span>
              ),
            }}
          />
        </Line>
      )}
    </SlideBody>
  );
}
