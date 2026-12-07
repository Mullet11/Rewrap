import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { copy } from '../copy/id.ts';
import { cardFileName } from '../core/share.ts';
import type { Recap } from '../state/recap.ts';
import { ShareCard } from './ShareCard.tsx';

type Status = 'idle' | 'saving' | 'saved' | 'failed';

/**
 * Tombol "Simpan gambar". Kartu ukuran asli dirender di luar layar supaya bisa
 * difoto tanpa terpengaruh skala pratinjau. Modul render dimuat lewat import dinamis,
 * tapi sudah dipanaskan di main.tsx jadi tidak ada request baru saat tombol ditekan.
 */
export function SaveImageButton({
  recap,
  className,
  statusClassName = '',
}: {
  recap: Recap;
  className: string;
  statusClassName?: string;
}) {
  const [status, setStatus] = useState<Status>('idle');
  const cardRef = useRef<HTMLDivElement>(null);

  const save = async (): Promise<void> => {
    const node = cardRef.current;
    if (!node || status === 'saving') return;
    setStatus('saving');
    try {
      const { renderCardPng, downloadDataUrl } = await import('../share/renderPng.ts');
      const dataUrl = await renderCardPng(node);
      downloadDataUrl(dataUrl, cardFileName(recap.groupName));
      setStatus('saved');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void save()}
        disabled={status === 'saving'}
        className={`${className} disabled:opacity-60`}
      >
        {status === 'saving' ? copy.share.saving : copy.share.save}
      </button>
      <p role="status" className={`w-full text-base font-semibold ${statusClassName}`}>
        {status === 'saved' && copy.share.saved}
        {status === 'failed' && copy.share.failed}
      </p>
      {createPortal(
        <div aria-hidden="true" className="pointer-events-none fixed top-0 left-[-20000px]">
          <ShareCard ref={cardRef} recap={recap} />
        </div>,
        document.body,
      )}
    </>
  );
}
