import { copy } from '../../copy/id.ts';
import type { Recap } from '../../state/recap.ts';
import { SaveImageButton } from '../SaveImageButton.tsx';
import { Template } from '../Template.tsx';
import { Hero, Line, SlideBody, Sub } from './parts.tsx';

const text = copy.story.closing;

export function ClosingSlide({
  recap,
  onReplay,
  onAnother,
}: {
  recap: Recap;
  onReplay: () => void;
  onAnother: () => void;
}) {
  const { groupName } = recap;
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
      <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <SaveImageButton
          recap={recap}
          className="rounded-full bg-sun px-7 py-3.5 text-lg font-bold text-ink transition-transform active:scale-95"
          statusClassName="order-last"
        />
        <button
          type="button"
          onClick={onReplay}
          className="rounded-full border-[3px] border-current px-6 py-3 text-lg font-bold transition-transform active:scale-95"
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
