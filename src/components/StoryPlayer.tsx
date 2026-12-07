import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { copy } from '../copy/id.ts';
import type { SlideTheme } from './slides/themes.ts';

export interface StorySlide {
  key: string;
  theme: SlideTheme;
  render: (controls: { restart: () => void }) => ReactNode;
}

const text = copy.story.player;

/**
 * Navigasi gaya story: tap sisi kiri untuk mundur, sisi kanan untuk lanjut,
 * panah keyboard di desktop, Escape untuk keluar. Slide tidak berpindah otomatis.
 */
export function StoryPlayer({ slides, onClose }: { slides: StorySlide[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const last = slides.length - 1;
  const slide = slides[Math.min(index, last)];

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const restart = useCallback(() => setIndex(0), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      } else if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, onClose]);

  if (!slide) return null;
  const toneClass = slide.theme.tone === 'ink' ? 'text-ink' : 'text-lilac';

  return (
    <div className="fixed inset-0 flex justify-center bg-ink">
      <section
        aria-roledescription="carousel"
        className={`relative h-dvh w-full max-w-md overflow-hidden transition-[background] duration-500 select-none ${toneClass}`}
        style={{ background: slide.theme.background }}
      >
        <div
          role="progressbar"
          aria-label={text.progress(index + 1, slides.length)}
          aria-valuemin={1}
          aria-valuemax={slides.length}
          aria-valuenow={index + 1}
          className="absolute inset-x-0 top-0 z-30 flex gap-1 px-3 pt-3"
        >
          {slides.map((item, i) => (
            <span
              key={item.key}
              className={`h-1 flex-1 rounded-full bg-current transition-opacity duration-300 ${
                i <= index ? 'opacity-90' : 'opacity-25'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={text.close}
          className="absolute top-6 right-3 z-30 flex size-11 items-center justify-center rounded-full"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-6 fill-none stroke-current stroke-[2.5]"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        {/* Area tap. Konten slide ada di atasnya dengan pointer-events: none.
            Keyboard memakai tombol panah, jadi area ini tidak ikut urutan Tab. */}
        <button
          type="button"
          onClick={prev}
          disabled={index === 0}
          aria-label={text.prev}
          tabIndex={-1}
          className="absolute inset-y-0 left-0 z-10 w-[30%] outline-none"
        />
        <button
          type="button"
          onClick={next}
          disabled={index === last}
          aria-label={text.next}
          tabIndex={-1}
          className="absolute inset-y-0 right-0 z-10 w-[70%] outline-none"
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.key}
            aria-live="polite"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
            className="pointer-events-none absolute inset-0 z-20"
          >
            {slide.render({ restart })}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
