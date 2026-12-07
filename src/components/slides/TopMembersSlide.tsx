import { copy } from '../../copy/id.ts';
import type { Stats } from '../../core/types.ts';
import { formatNumber, formatPercent } from '../../format.ts';
import { Template } from '../Template.tsx';
import { Line, SlideBody, Strong, Sub } from './parts.tsx';

const text = copy.story.topMembers;

export function TopMembersSlide({ stats }: { stats: Stats }) {
  const [first] = stats.topMembers;
  return (
    <SlideBody>
      <Line>{text.title}</Line>
      <ol className="flex flex-col gap-2.5">
        {stats.topMembers.map((member, index) => (
          <li
            key={member.name}
            className={`grid grid-cols-[1.75rem_1fr_auto] items-baseline gap-x-3 ${
              index === 0 ? 'text-[1.9rem] font-extrabold' : 'text-xl font-bold'
            } leading-tight [font-stretch:85%]`}
          >
            <span className="tabular-nums opacity-70">{index + 1}</span>
            <span className="truncate">{member.name}</span>
            <span className="text-right leading-none tabular-nums">
              {formatPercent(member.percent)}%
              <span className="mt-1 block text-sm font-semibold opacity-75">
                <Template text={text.count} values={{ count: formatNumber(member.count) }} />
              </span>
            </span>
          </li>
        ))}
      </ol>
      {first && (
        <Sub>
          <Template
            text={text.share}
            values={{
              name: <Strong>{first.name}</Strong>,
              percent: <Strong>{formatPercent(first.percent)}</Strong>,
            }}
          />
        </Sub>
      )}
    </SlideBody>
  );
}
