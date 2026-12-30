import type { ReactNode } from 'react';
import { Chef } from '../../../components/ui/Chef';

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center px-4 py-6">
      <Chef mood="grin" className="mx-auto -mb-1 h-44" />
      <div className="grid gap-4 rounded-card bg-card p-6 text-center shadow-sm">
        <h1 className="text-3xl leading-tight">{title}</h1>
        {children}
      </div>
    </main>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-card bg-kitchen px-4 py-2">
      {children}
    </p>
  );
}
