import { analyzeFile, type AnalysisResult, type AnalysisStep } from '../core/analyze.ts';

export type WorkerRequest = { id: number; file: File };

export type WorkerResponse =
  | { id: number; kind: 'step'; step: AnalysisStep }
  | { id: number; kind: 'done'; result: AnalysisResult };

function send(message: WorkerResponse): void {
  postMessage(message);
}

addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  const { id, file } = event.data;
  void analyzeFile(file, (step) => send({ id, kind: 'step', step })).then((result) =>
    send({ id, kind: 'done', result }),
  );
});
