import { z } from 'zod';
import { CATEGORIES, SLOT_ORDER, type MealSlot } from '../../lib/catalog';
import type { DishContent } from '../dishes';

export interface ProposedMenu {
  date: string;
  slot: MealSlot;
  dishIds: string[];
}

export type ProposalContent =
  { type: 'dish'; dish: DishContent } | { type: 'menu'; menus: ProposedMenu[] };

const orNull = <T extends z.ZodType>(schema: T) =>
  schema.nullish().transform((value) => value ?? null);

const dishPayload = z.object({
  name: z.string(),
  category: z.enum(CATEGORIES),
  ingredients: z.array(
    z.object({ name: z.string(), quantity: orNull(z.number()), unit: orNull(z.string()) }),
  ),
  prep_steps: z.array(z.string()).nullish(),
  cooking_steps: z.array(z.string()).nullish(),
});

const menuPayload = z.object({
  menus: z.array(
    z.object({ meal_date: z.string(), slot: z.enum(SLOT_ORDER), dish_ids: z.array(z.string()) }),
  ),
});

/** Đọc payload đã được DB kiểm tra khi tạo đề xuất. */
export function parseContent(type: string, payload: unknown): ProposalContent {
  if (type === 'menu') {
    return {
      type,
      menus: menuPayload
        .parse(payload)
        .menus.map(({ meal_date: date, slot, dish_ids: dishIds }) => ({ date, slot, dishIds }))
        .sort(
          (a, b) =>
            a.date.localeCompare(b.date) || SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot),
        ),
    };
  }
  const { prep_steps, cooking_steps, ...dish } = dishPayload.parse(payload);
  return {
    type: 'dish',
    dish: { ...dish, prepSteps: prep_steps ?? [], cookingSteps: cooking_steps ?? [] },
  };
}

/** DX-04: có ngày đã qua thì không duyệt được nữa. */
export const hasPassed = (content: ProposalContent, today: string): boolean =>
  content.type === 'menu' && content.menus.some((menu) => menu.date < today);
