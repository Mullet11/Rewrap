import type { ReactNode } from 'react';

/** Kerangka halaman utilitas (tutorial, unggah): kolom selebar HP, rata kiri. */
export function PageShell({
  backHref,
  backLabel,
  title,
  children,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-dvh bg-lilac text-ink">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-6 pb-10">
        <a
          href={backHref}
          className="-ml-1 flex w-fit items-center gap-1 rounded-full px-1 py-2 text-base font-semibold text-uv"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 fill-none stroke-current stroke-[2.5]"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
          {backLabel}
        </a>
        <h1 className="mt-6 text-[2.6rem] leading-[1.02] font-extrabold tracking-tight [font-stretch:78%]">
          {title}
        </h1>
        {children}
      </div>
    </main>
  );
}

export const primaryButton =
  'rounded-full bg-uv px-7 py-3.5 text-lg font-bold text-lilac transition-transform active:scale-95';
