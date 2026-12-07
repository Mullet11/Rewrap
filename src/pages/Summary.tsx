import { useEffect, useRef, useState, type ReactNode } from 'react';
import { awardValueText } from '../awardText.ts';
import { PageShell, primaryButton } from '../components/PageShell.tsx';
import { SaveImageButton } from '../components/SaveImageButton.tsx';
import { ShareCard } from '../components/ShareCard.tsx';
import { copy } from '../copy/id.ts';
import { CARD_HEIGHT, CARD_WIDTH } from '../core/share.ts';
import { AWARD_ORDER } from '../core/slides.ts';
import type { Stats } from '../core/types.ts';
import {
  fillTemplate,
  formatAverage,
  formatDate,
  formatHour,
  formatNumber,
  formatPercent,
} from '../format.ts';
import { href, navigate } from '../router.ts';
import { useRecap, type Recap } from '../state/recap.ts';

const text = copy.summary;

/** Pratinjau kartu: kartu ukuran asli diperkecil mengikuti lebar kolom. */
function CardPreview({ recap }: { recap: Recap }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(entry.contentRect.width / CARD_WIDTH);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={text.previewLabel}
      className="relative w-full overflow-hidden rounded-[1.75rem] rounded-bl-md shadow-[0_18px_40px_-18px_rgba(20,10,51,0.55)]"
      style={{ aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}` }}
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 origin-top-left"
        style={{ transform: `scale(${scale})` }}
      >
        <ShareCard recap={recap} />
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b-2 border-haze/70 py-3 last:border-b-0">
      <dt className="text-base text-ink/70">{label}</dt>
      <dd className="text-lg leading-snug font-bold">{children}</dd>
    </div>
  );
}

function Numbers({ stats }: { stats: Stats }) {
  return (
    <dl className="mt-3">
      <Row label={text.total}>{formatNumber(stats.totalMessages)}</Row>
      <Row label={text.range}>
        {fillTemplate(text.rangeValue, {
          from: formatDate(stats.firstMessageAt),
          to: formatDate(stats.lastMessageAt),
          days: formatNumber(stats.daySpan),
        })}
      </Row>
      <Row label={text.activeDays}>
        {fillTemplate(text.activeDaysValue, { days: formatNumber(stats.activeDays) })}
      </Row>
      <Row label={text.average}>
        {fillTemplate(text.averageValue, { average: formatAverage(stats.averagePerDay) })}
      </Row>
      <Row label={text.busiestHour}>{formatHour(stats.busiestHour)}</Row>
      <Row label={text.busiestDay}>{copy.story.busiestTime.days[stats.busiestWeekday]}</Row>
      <Row label={text.busiestDate}>
        {fillTemplate(text.busiestDateValue, {
          date: formatDate(stats.busiestDate.date),
          count: formatNumber(stats.busiestDate.count),
        })}
      </Row>
      {stats.topWord && (
        <Row label={text.topWord}>
          {fillTemplate(text.topWordValue, {
            word: stats.topWord.word,
            count: formatNumber(stats.topWord.count),
          })}
        </Row>
      )}
      {stats.topEmoji && <Row label={text.topEmoji}>{stats.topEmoji.emoji}</Row>}
      <Row label={text.topMembers}>
        <ol className="mt-1 flex flex-col gap-1">
          {stats.topMembers.map((member, index) => (
            <li key={member.name} className="flex gap-2">
              <span className="w-6 shrink-0 text-ink/50 tabular-nums">{index + 1}</span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{member.name}</span>
              <span className="shrink-0 font-semibold text-ink/75 tabular-nums">
                {fillTemplate(text.memberValue, {
                  count: formatNumber(member.count),
                  percent: formatPercent(member.percent),
                })}
              </span>
            </li>
          ))}
        </ol>
      </Row>
    </dl>
  );
}

function Awards({ stats }: { stats: Stats }) {
  const awards = AWARD_ORDER.flatMap((id) => stats.awards.filter((award) => award.id === id));
  if (awards.length === 0) return <p className="mt-3 text-lg">{text.noAwards}</p>;
  return (
    <ul className="mt-3 flex flex-col gap-3">
      {awards.map((award) => (
        <li key={award.id} className="rounded-[1.25rem] rounded-tl-md bg-white/60 px-5 py-4">
          <p className="text-base font-bold text-uv">{copy.story.awards[award.id].title}</p>
          <p className="text-xl leading-tight font-extrabold [overflow-wrap:anywhere]">
            {award.winner}
          </p>
          <p className="text-base text-ink/75">{awardValueText(award)}</p>
        </li>
      ))}
    </ul>
  );
}

export default function Summary() {
  const { recap, setRecap } = useRecap();

  useEffect(() => {
    if (!recap) navigate('upload');
  }, [recap]);

  if (!recap) return null;

  return (
    <PageShell
      backHref={href('upload')}
      backLabel={text.back}
      title={fillTemplate(text.title, { group: recap.groupName })}
    >
      <div className="mt-6">
        <CardPreview recap={recap} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <SaveImageButton recap={recap} className={primaryButton} statusClassName="order-last" />
        <button
          type="button"
          onClick={() => navigate('story')}
          className="rounded-full border-[3px] border-uv px-6 py-3 text-lg font-bold text-uv transition-transform active:scale-95"
        >
          {text.replay}
        </button>
        <button
          type="button"
          onClick={() => {
            setRecap(null);
            navigate('upload');
          }}
          className="text-lg font-semibold text-uv underline decoration-2 underline-offset-4"
        >
          {text.another}
        </button>
      </div>

      <h2 className="mt-10 text-[1.9rem] leading-none font-extrabold [font-stretch:80%]">
        {text.numbersTitle}
      </h2>
      <Numbers stats={recap.stats} />

      <h2 className="mt-10 text-[1.9rem] leading-none font-extrabold [font-stretch:80%]">
        {text.awardsTitle}
      </h2>
      <Awards stats={recap.stats} />
    </PageShell>
  );
}
