import type { ReactNode } from 'react';

/** Isi slide: rata kiri, diletakkan sedikit di bawah tengah supaya tidak tertutup progress bar. */
export function SlideBody({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full flex-col justify-center gap-5 px-6 pt-20 pb-12">{children}</div>
  );
}

/** Angka atau nama utama. size "md" untuk teks yang bisa panjang, misalnya nama grup. */
export function Hero({
  children,
  size = 'lg',
  as: Tag = 'span',
}: {
  children: ReactNode;
  size?: 'lg' | 'md';
  as?: 'span' | 'p';
}) {
  const scale =
    size === 'lg'
      ? 'text-[clamp(3.75rem,19vw,5.75rem)] leading-[0.88]'
      : 'text-[clamp(2.75rem,13vw,4rem)] leading-[0.92]';
  return (
    <Tag
      className={`my-1 block font-extrabold tracking-tight [overflow-wrap:anywhere] [font-stretch:75%] ${scale}`}
    >
      {children}
    </Tag>
  );
}

/** Kalimat utama slide. */
export function Line({ children }: { children: ReactNode }) {
  return <p className="text-[1.65rem] leading-[1.12] font-bold [font-stretch:85%]">{children}</p>;
}

/** Kalimat pendukung yang lebih kecil. */
export function Sub({ children }: { children: ReactNode }) {
  return <p className="max-w-[30ch] text-xl leading-snug font-medium opacity-85">{children}</p>;
}

/** Label award berbentuk gelembung chat. */
export function Sticker({ children }: { children: ReactNode }) {
  return (
    <p className="w-fit rounded-[1.25rem] rounded-bl-md bg-current/15 px-4 py-2 text-lg font-bold">
      {children}
    </p>
  );
}

/** Angka penting di tengah kalimat. */
export function Strong({ children }: { children: ReactNode }) {
  return <span className="font-extrabold">{children}</span>;
}
