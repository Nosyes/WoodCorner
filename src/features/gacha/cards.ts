import { TIERS, type DishCategory, type Tier } from '../../lib/catalog';

export interface GachaCard {
  position: number;
  tier: Tier;
  isPity: boolean;
  /** Vị trí thẻ gốc nếu đây là món tặng khi nổ đôi. */
  bonusOf: number | null;
  id: string;
  name: string;
  /** null là nguyên liệu. */
  category: DishCategory | null;
}

/** Một lần hiện món: thẻ gốc, kèm món tặng nếu nổ đôi. */
export interface CardGroup {
  tier: Tier;
  isPity: boolean;
  items: GachaCard[];
}

export const tierRank = (tier: Tier): number => TIERS.indexOf(tier);

/** HA-05: gom thẻ tặng vào thẻ gốc, xếp từ bậc thấp đến cao. */
export const groupCards = (cards: readonly GachaCard[]): CardGroup[] =>
  cards
    .filter((card) => card.bonusOf === null)
    .map((card) => ({
      tier: card.tier,
      isPity: card.isPity,
      items: [card, ...cards.filter((other) => other.bonusOf === card.position)],
    }))
    .sort((a, b) => tierRank(a.tier) - tierRank(b.tier));

/** HA-04: nước sôi theo bậc cao nhất trong cả lượt. */
export const topTier = (groups: readonly CardGroup[]): Tier => groups.at(-1)?.tier ?? 'blue';

export const hasDouble = (groups: readonly CardGroup[]): boolean =>
  groups.some((group) => group.items.length > 1);

const BOIL_SECONDS: Record<Tier, number> = { blue: 0.8, purple: 0.8, gold: 1.9, rainbow: 2.8 };

/** Thời lượng bước sôi trào, và lúc nồi trào lần hai (docs/06-giao-dien.md mục 5.3). */
export function boilTiming(top: Tier, double: boolean): { total: number; secondBoilAt: number } {
  const secondBoilAt = BOIL_SECONDS[top];
  const extra = tierRank(top) > 1 ? 1.45 : 0.8;
  return { total: secondBoilAt + (double ? extra : 0), secondBoilAt };
}
