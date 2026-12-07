import { copy } from '../../copy/id.ts';
import { Template } from '../Template.tsx';
import { Hero, Line, SlideBody, Sub } from './parts.tsx';

const text = copy.story.closing;

export function ClosingSlide({
  groupName,
  onReplay,
  onAnother,
}: {
  groupName: string;
  onReplay: () => void;
  onAnother: () => void;
}) {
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
      <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          onClick={onReplay}
          className="rounded-full bg-sun px-7 py-3.5 text-lg font-bold text-ink transition-transform active:scale-95"
        >
          {text.replay}
        </button>
        <button
          type="button"
          onClick={onAnother}
          className="text-lg font-semibold underline decoration-2 underline-offset-4"
        >
          {text.another}
        </button>
      </div>
    </SlideBody>
  );
}
