import type { Database } from './database.types';

type Enums = Database['public']['Enums'];
export type DishCategory = Enums['dish_category'];
export type MealSlot = Enums['meal_slot'];
export type Tier = Enums['gacha_tier'];

export const CATEGORIES = [
  'special',
  'canh',
  'mon_man',
  'rau',
  'mon_sang',
  'mon_phu',
  'an_vat',
  'trang_mieng',
] as const satisfies readonly DishCategory[];

/** Bốn buổi thường, theo thứ tự trong ngày. */
export const DAILY_SLOTS = ['sang', 'trua', 'toi', 'phu'] as const satisfies readonly MealSlot[];
export const SLOT_ORDER = ['ca_ngay', ...DAILY_SLOTS] as const satisfies readonly MealSlot[];

/** Từ thấp đến cao. */
export const TIERS = ['blue', 'purple', 'gold', 'rainbow'] as const satisfies readonly Tier[];

export function tierOf(category: DishCategory): Tier {
  if (category === 'special') return 'rainbow';
  return ['canh', 'mon_man', 'rau', 'mon_sang'].includes(category) ? 'gold' : 'purple';
}
