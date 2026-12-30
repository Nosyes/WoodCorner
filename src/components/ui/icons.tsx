import type { ReactNode } from 'react';

const PATHS = {
  calendar: (
    <path d="M5 8Q5 5 8 5H24Q27 5 27 8V24Q27 27 24 27H8Q5 27 5 24ZM5 12H27M11 3V7M21 3V7" />
  ),
  dishes: <path d="M4 14H28Q27 26 19 27H13Q5 26 4 14ZM12 10Q9 7 12 4M20 10Q17 7 20 4" />,
  gacha: <path d="M16 4 19 12 28 13 21 19 23 28 16 23 9 28 11 19 4 13 13 12Z" />,
  proposals: <path d="M5 8H27V24H5ZM5 9 16 18 27 9" />,
  more: <path d="M6 9H26M6 16H26M6 23H26" />,
  bell: <path d="M7 22Q9 19 9 14 9 7 16 7T23 14Q23 19 25 22ZM13 26Q16 29 19 26M16 7V4" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = 'size-7' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}
