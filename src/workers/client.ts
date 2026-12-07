import type { AnalysisResult, AnalysisStep } from '../core/analyze.ts';
import type { WorkerRequest, WorkerResponse } from './analyze.worker.ts';

let worker: Worker | null = null;
let nextJobId = 0;

function getWorker(): Worker {
  worker ??= new Worker(new URL('./analyze.worker.ts', import.meta.url), { type: 'module' });
  return worker;
}

/**
 * Buat worker sejak halaman dibuka, supaya file script worker ikut termuat di awal
 * dan tidak ada request jaringan sama sekali saat user mengunggah chat.
 */
export function prepareWorker(): void {
  getWorker();
}

/** Jalankan analisis di Web Worker supaya UI tidak macet. Satu worker dipakai ulang. */
export function analyzeInWorker(
  file: File,
  onStep: (step: AnalysisStep) => void,
): { result: Promise<AnalysisResult>; cancel: () => void } {
  const current = getWorker();
  const id = ++nextJobId;
  let cleanup = (): void => {};

  const result = new Promise<AnalysisResult>((resolve) => {
    const onMessage = (event: MessageEvent<WorkerResponse>): void => {
      const message = event.data;
      if (message.id !== id) return;
      if (message.kind === 'step') {
        onStep(message.step);
        return;
      }
      cleanup();
      resolve(message.result);
    };
    const onError = (): void => {
      cleanup();
      // Worker yang error dibuang. Worker baru dibuat saat dibutuhkan lagi.
      current.terminate();
      if (worker === current) worker = null;
      resolve({ ok: false, error: 'readFailed' });
    };
    cleanup = () => {
      current.removeEventListener('message', onMessage);
      current.removeEventListener('error', onError);
    };
    current.addEventListener('message', onMessage);
    current.addEventListener('error', onError);
    const request: WorkerRequest = { id, file };
    current.postMessage(request);
  });

  // Membatalkan cukup dengan berhenti mendengarkan. Hasil job lama diabaikan.
  return { result, cancel: () => cleanup() };
}
