import type { ReactNode } from 'react';

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-card bg-kitchen px-4 py-2">
      {children}
    </p>
  );
}
