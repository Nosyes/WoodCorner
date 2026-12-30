import type { ReactNode } from 'react';
import { errorMessage } from '../../lib/errors';
import { strings } from '../../lib/strings';
import { Button } from './Button';
import { Chef } from './Chef';

/** Khung xương khi đang tải (UI-06). */
export function LoadingState({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" className="grid gap-3">
      <span className="sr-only">{strings.common.loading}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-card bg-kitchen" />
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  body?: string;
  action?: ReactNode;
}

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <section className="grid justify-items-center gap-2 rounded-card bg-card p-6 text-center shadow-sm">
      <Chef className="h-40" />
      <h2 className="text-2xl">{title}</h2>
      {body && <p>{body}</p>}
      {action}
    </section>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <section
      role="alert"
      className="grid justify-items-center gap-2 rounded-card bg-card p-6 text-center shadow-sm"
    >
      <Chef mood="awkward" className="h-40" />
      <h2 className="text-2xl">{strings.common.errorTitle}</h2>
      <p>{errorMessage(error)}</p>
      <Button onClick={onRetry}>{strings.common.retry}</Button>
    </section>
  );
}
