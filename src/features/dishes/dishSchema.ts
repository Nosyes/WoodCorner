import { z } from 'zod';
import { CATEGORIES } from '../../lib/catalog';
import { strings } from '../../lib/strings';
import type { Dish } from './api/dishesApi';

const text = strings.dishes;

/** Nhận cả "0,5" và "0.5". Để trống là không rõ số lượng. */
const quantity = z.string().transform((value, context) => {
  const clean = value.trim().replace(',', '.');
  if (clean === '') return null;
  const number = Number(clean);
  if (Number.isFinite(number) && number > 0) return number;
  context.addIssue({ code: 'custom', message: text.quantityInvalid });
  return z.NEVER;
});

/** Lúc mới mở form thì chưa chọn loại nào, nên đầu vào là chuỗi bất kỳ. */
const category = z.string().transform((value, context) => {
  const found = CATEGORIES.find((item) => item === value);
  if (found) return found;
  context.addIssue({ code: 'custom', message: text.categoryRequired });
  return z.NEVER;
});

const steps = z
  .array(z.object({ text: z.string() }))
  .transform((rows) => rows.map((row) => row.text.trim()).filter(Boolean));

/** MA-01. Dòng nguyên liệu không có tên bị bỏ qua, nhưng phải còn ít nhất một dòng. */
export const dishFormSchema = z.object({
  name: z.string().trim().min(1, text.nameRequired),
  category,
  ingredients: z
    .array(
      z.object({
        name: z.string().trim(),
        quantity,
        unit: z
          .string()
          .trim()
          .transform((value) => value || null),
      }),
    )
    .transform((rows) => rows.filter((row) => row.name !== ''))
    .refine((rows) => rows.length > 0, text.ingredientRequired),
  prep_steps: steps,
  cooking_steps: steps,
});

export type DishFormValues = z.input<typeof dishFormSchema>;
export type DishInput = z.output<typeof dishFormSchema>;

export const emptyIngredient = { name: '', quantity: '', unit: '' };

/** Nội dung món, không phụ thuộc món đã lưu hay mới là đề xuất. */
export type DishContent = Pick<
  Dish,
  'name' | 'category' | 'ingredients' | 'prepSteps' | 'cookingSteps'
>;

export function toFormValues(dish?: DishContent): DishFormValues {
  const toSteps = (rows: string[] = []) => rows.map((row) => ({ text: row }));
  return {
    name: dish?.name ?? '',
    category: dish?.category ?? '',
    ingredients: dish?.ingredients.map((item) => ({
      name: item.name,
      quantity: item.quantity === null ? '' : formatQuantity(item.quantity),
      unit: item.unit ?? '',
    })) ?? [emptyIngredient],
    prep_steps: toSteps(dish?.prepSteps),
    cooking_steps: toSteps(dish?.cookingSteps),
  };
}

export const formatQuantity = (value: number): string => String(value).replace('.', ',');
