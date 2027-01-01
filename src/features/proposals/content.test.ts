import { expect, test } from 'vitest';
import { hasPassed, parseContent } from './content';

test('đọc đề xuất món thiếu số lượng và bước nấu', () => {
  expect(
    parseContent('dish', { name: 'Canh', category: 'canh', ingredients: [{ name: 'me' }] }),
  ).toEqual({
    type: 'dish',
    dish: {
      name: 'Canh',
      category: 'canh',
      ingredients: [{ name: 'me', quantity: null, unit: null }],
      prepSteps: [],
      cookingSteps: [],
    },
  });
});

test('DX-04: thực đơn có ngày đã qua thì không duyệt được', () => {
  const content = parseContent('menu', {
    menus: [
      { meal_date: '2027-03-03', slot: 'toi', dish_ids: [] },
      { meal_date: '2027-03-02', slot: 'trua', dish_ids: [] },
    ],
  });
  expect(content.type === 'menu' && content.menus[0]?.date).toBe('2027-03-02');
  expect(hasPassed(content, '2027-03-02')).toBe(false);
  expect(hasPassed(content, '2027-03-03')).toBe(true);
});
