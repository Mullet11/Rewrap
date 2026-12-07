import type { ReactNode } from 'react';

type Side = 'left' | 'right';
type Tone = 'sun' | 'lilac' | 'uv';

const TONES: Record<Tone, string> = {
  sun: 'bg-sun text-ink',
  lilac: 'bg-lilac text-ink',
  uv: 'bg-uv text-lilac',
};

/** Gelembung chat. Sudut dengan "ekor" kecil ada di sisi pengirim. */
export function Bubble({
  side,
  tone,
  className = '',
  children,
}: {
  side: Side;
  tone: Tone;
  className?: string;
  children: ReactNode;
}) {
  const shape =
    side === 'left' ? 'rounded-[1.75rem] rounded-bl-md' : 'rounded-[1.75rem] rounded-br-md';
  const align = side === 'left' ? 'self-start' : 'self-end';
  return <div className={`${shape} ${align} ${TONES[tone]} ${className}`}>{children}</div>;
}

/** Tiga titik "sedang mengetik". */
export function TypingDots({ label }: { label: string }) {
  return (
    <span role="status" aria-label={label} className="flex items-center gap-1.5 px-1 py-2">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          aria-hidden="true"
          className="animate-typing-dot size-2.5 rounded-full bg-ink"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}
