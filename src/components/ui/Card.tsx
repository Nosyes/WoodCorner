import type { HTMLAttributes } from 'react';

export function Card({ className = '', ...rest }: HTMLAttributes<HTMLElement>) {
  return <section className={`rounded-card bg-card p-4 shadow-sm ${className}`} {...rest} />;
}
