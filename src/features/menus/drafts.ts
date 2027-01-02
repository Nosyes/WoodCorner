import { tierOf, type DishCategory, type MealSlot } from '../../lib/catalog';
import type { SuggestionWarning } from './api/menusApi';

/** Một bữa đang soạn, chưa lưu. */
export interface Draft {
  date: string;
  slot: MealSlot;
  dishIds: string[];
  warnings: SuggestionWarning[];
}

/** Dạng mà các hàm DB nhận. */
export const toMenuInput = ({ date, slot, dishIds }: Omit<Draft, 'warnings'>) => ({
  meal_date: date,
  slot,
  dish_ids: dishIds,
});
export type MenuInput = ReturnType<typeof toMenuInput>;

export const draftKey = ({ date, slot }: { date: string; slot: MealSlot }) => `${date}|${slot}`;

/** Bữa trống cho từng ngày và buổi. Bật Special thì ngày hợp lệ dùng buổi cả ngày (TD-04). */
export function createDrafts(
  dates: string[],
  slots: MealSlot[],
  special: boolean,
  isSpecialDay: (date: string) => boolean,
): Draft[] {
  return dates.toSorted().flatMap((date) => {
    const daySlots: MealSlot[] =
      special && isSpecialDay(date)
        ? ['ca_ngay', ...slots.filter((slot) => slot === 'phu')]
        : slots;
    return daySlots.map((slot) => ({ date, slot, dishIds: [], warnings: [] }));
  });
}

/** TD-02: bữa trưa, tối thiếu canh, mặn hay rau thì nhắc, không chặn. */
export function missingCategories(slot: MealSlot, categories: DishCategory[]): DishCategory[] {
  if ((slot !== 'trua' && slot !== 'toi') || categories.length === 0) return [];
  const needed: DishCategory[] = ['canh', 'mon_man', 'rau'];
  return needed.filter((category) => !categories.includes(category));
}

/** TD-01: phải có ít nhất một bữa, và bữa nào cũng có món. */
export const canSave = (drafts: Draft[]): boolean =>
  drafts.length > 0 && drafts.every((draft) => draft.dishIds.length > 0);

/** Buổi gợi ý khi xếp một món có sẵn vào lịch. */
export function defaultSlot(category: DishCategory): MealSlot {
  if (category === 'special') return 'ca_ngay';
  if (category === 'mon_sang') return 'sang';
  return tierOf(category) === 'gold' ? 'trua' : 'phu';
}

/** TD-04, TD-05: buổi cả ngày chỉ có Special, buổi khác không có Special. */
export const fitsSlot = (slot: MealSlot, category: DishCategory): boolean =>
  (slot === 'ca_ngay') === (category === 'special');
