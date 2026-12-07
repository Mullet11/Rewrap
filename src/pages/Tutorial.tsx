import { useState } from 'react';
import { Bubble } from '../components/Bubble.tsx';
import { PageShell, primaryButton } from '../components/PageShell.tsx';
import { copy } from '../copy/id.ts';
import { href } from '../router.ts';

type Platform = 'android' | 'iphone';

function guessPlatform(): Platform {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'iphone' : 'android';
}

export default function Tutorial() {
  const [platform, setPlatform] = useState<Platform>(guessPlatform);
  const steps = platform === 'android' ? copy.tutorial.androidSteps : copy.tutorial.iphoneSteps;

  return (
    <PageShell
      backHref={href('landing')}
      backLabel={copy.tutorial.back}
      title={copy.tutorial.title}
    >
      <p className="mt-3 max-w-[36ch] text-lg leading-snug">{copy.tutorial.intro}</p>

      <div
        role="radiogroup"
        aria-label={copy.tutorial.platformLabel}
        className="mt-8 grid grid-cols-2 rounded-full bg-haze/50 p-1"
      >
        {(['android', 'iphone'] as const).map((option) => {
          const selected = option === platform;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setPlatform(option)}
              className={`rounded-full py-2.5 text-base font-bold transition-colors ${
                selected ? 'bg-ink text-lilac' : 'text-ink'
              }`}
            >
              {copy.tutorial[option]}
            </button>
          );
        })}
      </div>

      <ol className="mt-8 flex flex-col gap-5">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-uv text-base font-bold text-lilac"
            >
              {index + 1}
            </span>
            <span className="pt-1 text-lg leading-snug">{step}</span>
          </li>
        ))}
      </ol>

      <Bubble
        side="left"
        tone="uv"
        className="mt-10 max-w-[30ch] px-5 py-3.5 text-base leading-snug"
      >
        {copy.tutorial.zipNote}
      </Bubble>

      <div className="mt-auto pt-10">
        <a href={href('upload')} className={`inline-block ${primaryButton}`}>
          {copy.tutorial.upload}
        </a>
      </div>
    </PageShell>
  );
}
