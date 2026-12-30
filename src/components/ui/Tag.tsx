import type { ReactNode } from 'react';
import { tierOf, type DishCategory, type Tier } from '../../lib/catalog';
import { strings } from '../../lib/strings';

const TONES = {
  blue: 'bg-tier-blue',
  purple: 'bg-tier-purple',
  gold: 'bg-tier-gold',
  rainbow: 'bg-tier-rainbow',
  mint: 'bg-mint',
  plain: 'bg-kitchen',
};

export function Tag({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-0.5 text-sm font-extrabold whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/** Bậc luôn có tên kèm màu (UI-03). */
export const TierTag = ({ tier }: { tier: Tier }) => <Tag tone={tier}>{strings.tiers[tier]}</Tag>;

export const CategoryTag = ({ category }: { category: DishCategory }) => (
  <Tag tone={tierOf(category)}>{strings.categories[category]}</Tag>
);
