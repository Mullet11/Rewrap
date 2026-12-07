import { copy } from './copy/id.ts';

/** Kerangka sementara. Halaman sebenarnya dibangun di M3. */
export default function App() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">{copy.landing.title}</h1>
      <p className="max-w-sm text-base opacity-80">{copy.landing.privacy}</p>
    </main>
  );
}
