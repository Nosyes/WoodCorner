import { expect, test } from 'vitest';
import type { Dish } from './api/dishesApi';
import { dishFormSchema, emptyIngredient, toFormValues } from './dishSchema';
import { filterDishes } from './filterDishes';

const dish: Dish = {
  id: '1',
  name: 'Canh chua cá lóc',
  category: 'canh',
  active: true,
  prepSteps: ['Làm cá'],
  cookingSteps: [],
  ingredients: [{ name: 'Me', quantity: 0.5, unit: 'kg' }],
};

test('MA-01: form báo thiếu tên, category và nguyên liệu', () => {
  const result = dishFormSchema.safeParse(toFormValues());
  expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
    'name',
    'category',
    'ingredients',
  ]);
});

test('MA-01: bỏ dòng trống, đọc số lượng có dấu phẩy', () => {
  const values = toFormValues(dish);
  values.ingredients.push(emptyIngredient);
  values.prep_steps.push({ text: ' ' });
  expect(dishFormSchema.parse(values)).toEqual({
    name: 'Canh chua cá lóc',
    category: 'canh',
    ingredients: [{ name: 'Me', quantity: 0.5, unit: 'kg' }],
    prep_steps: ['Làm cá'],
    cooking_steps: [],
  });
  values.ingredients = [{ name: 'Me', quantity: '-1', unit: '' }];
  expect(dishFormSchema.safeParse(values).success).toBe(false);
});

test('F1: tìm theo tên món hoặc nguyên liệu, lọc category', () => {
  const dishes = [dish, { ...dish, id: '2', name: 'Phở bò', category: 'special' as const }];
  expect(filterDishes(dishes, 'canh CHUA', null).map((item) => item.id)).toEqual(['1']);
  expect(filterDishes(dishes, 'me', null)).toHaveLength(2);
  expect(filterDishes(dishes, '', 'special').map((item) => item.id)).toEqual(['2']);
});
