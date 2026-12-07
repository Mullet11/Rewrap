import { useEffect, useRef, useState, type DragEvent } from 'react';
import { PageShell, primaryButton } from '../components/PageShell.tsx';
import { copy } from '../copy/id.ts';
import type { AnalysisErrorCode, AnalysisStep } from '../core/analyze.ts';
import type { Stats } from '../core/types.ts';
import { href, navigate } from '../router.ts';
import { useRecap } from '../state/recap.ts';
import { analyzeInWorker } from '../workers/client.ts';

type State =
  | { kind: 'idle' }
  | { kind: 'working'; step: AnalysisStep }
  | { kind: 'error'; error: AnalysisErrorCode }
  | { kind: 'ready'; stats: Stats; groupName: string | null };

const numberFormat = new Intl.NumberFormat('id-ID');

export default function Upload() {
  const { recap, setRecap } = useRecap();
  // Kembali dari story: tampilkan lagi hasil yang sama, tanpa mengunggah ulang.
  const [state, setState] = useState<State>(() =>
    recap ? { kind: 'ready', stats: recap.stats, groupName: recap.groupName } : { kind: 'idle' },
  );
  const [dragging, setDragging] = useState(false);
  const [typedName, setTypedName] = useState('');
  const cancelRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => cancelRef.current?.(), []);

  const start = (file: File): void => {
    cancelRef.current?.();
    setTypedName('');
    setState({ kind: 'working', step: 'reading' });
    const job = analyzeInWorker(file, (step) => setState({ kind: 'working', step }));
    cancelRef.current = job.cancel;
    void job.result.then((result) => {
      cancelRef.current = null;
      if (!result.ok) {
        setState({ kind: 'error', error: result.error });
        return;
      }
      setState({ kind: 'ready', stats: result.stats, groupName: result.groupName });
    });
  };

  const reset = (): void => {
    setRecap(null);
    setState({ kind: 'idle' });
    if (inputRef.current) inputRef.current.value = '';
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>): void => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) start(file);
  };

  return (
    <PageShell backHref={href('landing')} backLabel={copy.upload.back} title={copy.upload.title}>
      <p className="mt-3 text-lg leading-snug">{copy.upload.hint}</p>

      {(state.kind === 'idle' || state.kind === 'error') && (
        <>
          <label
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`mt-8 flex cursor-pointer flex-col items-center gap-3 rounded-[1.75rem] border-[3px] border-dashed px-6 py-12 text-center transition-colors focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-gum ${
              dragging ? 'border-uv bg-haze/40' : 'border-haze'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".zip,.txt,application/zip,text/plain"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) start(file);
              }}
            />
            <span className={primaryButton}>{copy.upload.pick}</span>
            <span className="text-base text-ink/70">{copy.upload.drop}</span>
          </label>

          {state.kind === 'error' && (
            <p
              role="alert"
              className="mt-5 rounded-[1.25rem] rounded-tl-md bg-gum px-5 py-3.5 text-base leading-snug font-semibold text-ink"
            >
              {copy.errors[state.error]}
            </p>
          )}

          <p className="mt-6 text-base text-ink/80">{copy.upload.privacy}</p>
          <p className="mt-2 text-base text-ink/80">
            {copy.upload.noFileYet}{' '}
            <a
              href={href('tutorial')}
              className="font-semibold text-uv underline decoration-2 underline-offset-4"
            >
              {copy.upload.seeHowTo}
            </a>
          </p>
        </>
      )}

      {state.kind === 'working' && (
        <div
          role="status"
          className="mt-8 flex items-center gap-4 rounded-[1.75rem] bg-uv px-6 py-8 text-lilac"
        >
          <span
            aria-hidden="true"
            className="size-6 shrink-0 animate-spin rounded-full border-[3px] border-haze border-t-sun motion-reduce:animate-none"
          />
          <span className="text-xl font-bold">{copy.upload.progress[state.step]}</span>
        </div>
      )}

      {state.kind === 'ready' && (
        <div className="mt-8 flex flex-col gap-6">
          <div className="rounded-[1.75rem] rounded-bl-md bg-sun px-6 py-6">
            <p className="text-[2rem] leading-none font-extrabold [font-stretch:80%]">
              {copy.upload.readyTitle}
            </p>
            <p className="mt-2 text-lg leading-snug">
              {(state.groupName ?? typedName.trim())
                ? copy.upload.readySummary(
                    numberFormat.format(state.stats.totalMessages),
                    state.groupName ?? typedName.trim(),
                  )
                : copy.upload.readySummaryNoName(numberFormat.format(state.stats.totalMessages))}
            </p>
          </div>

          {state.groupName === null && (
            <div className="flex flex-col gap-2">
              <label htmlFor="group-name" className="text-lg font-bold">
                {copy.upload.groupNameLabel}
              </label>
              <p id="group-name-hint" className="text-base text-ink/75">
                {copy.upload.groupNameHint}
              </p>
              <input
                id="group-name"
                aria-describedby="group-name-hint"
                value={typedName}
                onChange={(event) => setTypedName(event.target.value)}
                placeholder={copy.upload.groupNamePlaceholder}
                maxLength={60}
                className="mt-1 rounded-2xl border-[3px] border-haze bg-white/60 px-4 py-3 text-lg outline-none focus:border-uv"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              disabled={!(state.groupName ?? typedName.trim())}
              onClick={() => {
                const groupName = state.groupName ?? typedName.trim();
                if (!groupName) return;
                setRecap({ stats: state.stats, groupName });
                navigate('story');
              }}
              className={`${primaryButton} disabled:opacity-40`}
            >
              {copy.upload.watch}
            </button>
            <button
              type="button"
              onClick={reset}
              className="text-lg font-semibold text-uv underline decoration-2 underline-offset-4"
            >
              {copy.upload.another}
            </button>
          </div>
        </div>
      )}
    </PageShell>
  );
}
