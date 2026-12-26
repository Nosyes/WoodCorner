import { strings } from '../lib/strings';

export function ComingSoon() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-app items-center px-4">
      <div className="w-full rounded-card bg-card p-6 text-center shadow-sm">
        <h1 className="text-3xl">{strings.comingSoon.title}</h1>
        <p className="mt-2">{strings.comingSoon.body}</p>
      </div>
    </main>
  );
}
