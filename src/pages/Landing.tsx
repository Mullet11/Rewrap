import { useEffect, useState } from 'react';
import { Bubble, TypingDots } from '../components/Bubble.tsx';
import { copy } from '../copy/id.ts';
import { href } from '../router.ts';

/** 0: gelembung nama, 1: sedang mengetik, 2: tagline dan tombol. */
type Phase = 0 | 1 | 2;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function Landing() {
  const [phase, setPhase] = useState<Phase>(() => (prefersReducedMotion() ? 2 : 0));

  useEffect(() => {
    if (phase === 2) return;
    const timer = window.setTimeout(() => setPhase(phase === 0 ? 1 : 2), phase === 0 ? 550 : 900);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <main className="min-h-dvh bg-uv text-lilac">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-12 pb-8">
        <h1 className="sr-only">{copy.landing.title}</h1>

        <div aria-hidden="true" className="flex flex-1 flex-col justify-center gap-3">
          <Bubble side="left" tone="sun" className="animate-bubble-pop px-6 pt-3 pb-4">
            <span className="block text-[clamp(3.75rem,19vw,5.25rem)] leading-none font-extrabold tracking-tight [font-stretch:75%]">
              {copy.landing.titleName}
            </span>
          </Bubble>

          {phase === 1 && (
            <Bubble side="right" tone="lilac" className="animate-bubble-pop px-5 py-3">
              <TypingDots label={copy.landing.typing} />
            </Bubble>
          )}

          {phase === 2 && (
            <Bubble
              side="right"
              tone="lilac"
              className="animate-bubble-pop max-w-[19rem] px-6 pt-4 pb-5"
            >
              <span className="block text-[clamp(1.9rem,9vw,2.5rem)] leading-[1.02] font-bold [font-stretch:82%]">
                {copy.landing.titleTagline}
              </span>
            </Bubble>
          )}
        </div>

        <div
          className={`mt-10 flex flex-col gap-6 transition-opacity duration-500 motion-reduce:transition-none ${
            phase === 2 ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <p className="flex max-w-[34ch] gap-3 text-[0.95rem] leading-snug text-haze">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="mt-0.5 size-5 shrink-0 fill-none stroke-current stroke-2"
            >
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" />
            </svg>
            {copy.landing.privacy}
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href={href('upload')}
              className="rounded-full bg-sun px-7 py-3.5 text-lg font-bold text-ink transition-transform active:scale-95"
            >
              {copy.landing.start}
            </a>
            <a
              href={href('tutorial')}
              className="text-base font-semibold text-lilac underline decoration-haze decoration-2 underline-offset-4"
            >
              {copy.landing.howTo}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
