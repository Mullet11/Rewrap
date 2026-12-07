import { copy } from '../../copy/id.ts';
import { Template } from '../Template.tsx';
import { Hero, Line, SlideBody, Sub } from './parts.tsx';

const text = copy.story.opening;

export function OpeningSlide({ groupName }: { groupName: string }) {
  return (
    <SlideBody>
      <Line>
        <Template
          text={text.line}
          values={{
            group: (end: string) => (
              <Hero size={groupName.length > 16 ? 'md' : 'lg'}>
                {groupName}
                {end}
              </Hero>
            ),
          }}
        />
      </Line>
      <Sub>{text.sub}</Sub>
    </SlideBody>
  );
}
