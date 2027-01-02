import { expect, test } from 'vitest';
import type { Tier } from '../../lib/catalog';
import { boilTiming, groupCards, hasDouble, topTier, type GachaCard } from './cards';

const card = (position: number, tier: Tier, bonusOf: number | null = null): GachaCard => ({
  position,
  tier,
  bonusOf,
  isPity: false,
  id: `id${position}`,
  name: `Món ${position}`,
  category: tier === 'blue' ? null : 'canh',
});

test('HA-05: gom thẻ tặng vào thẻ gốc, hiện từ bậc thấp đến cao', () => {
  const groups = groupCards([
    card(1, 'gold'),
    card(2, 'gold', 1),
    card(3, 'blue'),
    card(4, 'rainbow'),
    card(5, 'purple'),
  ]);
  expect(groups.map((group) => group.items.map((item) => item.position))).toEqual([
    [3],
    [5],
    [1, 2],
    [4],
  ]);
});

test('HA-04: màu nước theo bậc cao nhất trong lượt', () => {
  expect(topTier(groupCards([card(1, 'gold'), card(2, 'blue')]))).toBe('gold');
  expect(hasDouble(groupCards([card(1, 'gold'), card(2, 'blue')]))).toBe(false);
  expect(hasDouble(groupCards([card(1, 'gold'), card(2, 'gold', 1)]))).toBe(true);
});

test('thời lượng bước 4 theo bảng 5.3', () => {
  const total = (tier: Tier, double: boolean) => boilTiming(tier, double).total;
  expect(total('blue', false)).toBe(0.8);
  expect(total('purple', false)).toBe(0.8);
  expect(total('gold', false)).toBe(1.9);
  expect(total('rainbow', false)).toBe(2.8);
  expect(total('purple', true)).toBeCloseTo(1.6);
  expect(total('gold', true)).toBeCloseTo(3.35);
  expect(total('rainbow', true)).toBeCloseTo(4.25);
});
