import { forwardRef } from 'react';
import { awardValueText } from '../awardText.ts';
import { copy } from '../copy/id.ts';
import { CARD_HEIGHT, CARD_TOP_MEMBERS, CARD_WIDTH, pickCardAwards } from '../core/share.ts';
import { fillTemplate, formatHour, formatNumber, formatPercent } from '../format.ts';
import type { Recap } from '../state/recap.ts';

const text = copy.card;

/** Nama grup maksimal dua baris. Makin panjang namanya, makin kecil hurufnya. */
function groupNameSize(name: string): number {
  if (name.length > 32) return 80;
  if (name.length > 18) return 100;
  return 128;
}

/**
 * Kartu share 1080 x 1920 px. Semua ukuran dalam px karena kartu ini dirender
 * apa adanya ke PNG, lalu diperkecil dengan transform kalau ditampilkan sebagai pratinjau.
 * Tata letaknya sudah dicek muat untuk nama grup, nama anggota, dan nama pemenang
 * yang panjang (teks yang kepanjangan dipotong dengan elipsis).
 */
export const ShareCard = forwardRef<HTMLDivElement, { recap: Recap }>(function ShareCard(
  { recap },
  ref,
) {
  const { stats, groupName } = recap;
  const awards = pickCardAwards(stats);
  const top = stats.topMembers.slice(0, CARD_TOP_MEMBERS);

  return (
    <div
      ref={ref}
      // Bagian kartu tidak boleh menyusut: elemen dengan overflow hidden bisa ditekan
      // flexbox sampai teksnya terpotong.
      className="flex flex-col font-sans text-lilac [&>*]:shrink-0"
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        padding: '96px 96px 104px',
        background: 'linear-gradient(165deg, #3d1fe0 0%, #7a2bd6 55%, #ff5ca8 100%)',
      }}
    >
      <p className="font-extrabold tracking-tight [font-stretch:75%]" style={{ fontSize: 48 }}>
        {text.brand}
      </p>

      <p
        className="line-clamp-2 font-extrabold tracking-tight [overflow-wrap:anywhere] [font-stretch:75%]"
        // line-clamp memotong apa pun di luar kotak baris, jadi line-height jangan di bawah 1
        // supaya huruf tinggi dan ekor huruf seperti g dan j tidak terpotong.
        style={{ fontSize: groupNameSize(groupName), lineHeight: 1.08, marginTop: 36 }}
      >
        {groupName}
      </p>

      <div style={{ marginTop: 56 }}>
        <p
          className="font-extrabold tracking-tight text-sun tabular-nums [font-stretch:75%]"
          style={{ fontSize: 240, lineHeight: 0.85 }}
        >
          {formatNumber(stats.totalMessages)}
        </p>
        <p className="font-bold [font-stretch:85%]" style={{ fontSize: 54, marginTop: 20 }}>
          {fillTemplate(text.messages, { days: formatNumber(stats.daySpan) })}
        </p>
      </div>

      <div style={{ marginTop: 72 }}>
        <p className="font-bold opacity-80" style={{ fontSize: 40 }}>
          {text.topMembers}
        </p>
        <ol className="flex flex-col" style={{ marginTop: 16, gap: 10 }}>
          {top.map((member, index) => (
            <li
              key={member.name}
              className="grid items-baseline font-bold [font-stretch:85%]"
              style={{ gridTemplateColumns: '64px 1fr auto', columnGap: 20, fontSize: 60 }}
            >
              <span className="opacity-60 tabular-nums">{index + 1}</span>
              <span className="truncate">{member.name}</span>
              <span className="tabular-nums">{formatPercent(member.percent)}%</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-auto flex flex-col" style={{ paddingTop: 40, gap: 20 }}>
        <p
          className="w-fit bg-sun font-bold text-ink [font-stretch:85%]"
          style={{ fontSize: 50, padding: '22px 40px 26px', borderRadius: '48px 48px 48px 14px' }}
        >
          {fillTemplate(text.busiestHour, { hour: formatHour(stats.busiestHour) })}
        </p>
        {awards.map((award) => (
          <div
            key={award.id}
            className="self-end bg-lilac text-ink"
            style={{
              maxWidth: 800,
              padding: '24px 40px 28px',
              borderRadius: '48px 48px 14px 48px',
            }}
          >
            <p className="font-bold opacity-70" style={{ fontSize: 34 }}>
              {copy.story.awards[award.id].title}
            </p>
            <p
              className="truncate font-extrabold [font-stretch:80%]"
              style={{ fontSize: 60, lineHeight: 1.1 }}
            >
              {award.winner}
            </p>
            <p className="font-semibold" style={{ fontSize: 36 }}>
              {awardValueText(award)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
});
