import { expect, test } from 'vitest';
import featureDoc from '../../../docs/03-chuc-nang.md?raw';
import { AI_PROMPT, parseAiAnswer } from './aiImport';

const soup = {
  name: 'Canh chua cá lóc',
  category: 'canh',
  ingredients: [
    { name: 'cá lóc', quantity: 500, unit: 'g' },
    { name: 'me', quantity: null, unit: null },
  ],
  prep_steps: ['Làm sạch cá, cắt khúc'],
  cooking_steps: ['Nấu nước me', 'Cho cá vào nấu chín'],
};
const json = JSON.stringify({ dishes: [soup] });
const errorsOf = (dish: object) => {
  const result = parseAiAnswer(JSON.stringify({ dishes: [soup, dish] }));
  return result.ok ? [] : result.errors;
};

test('F3: prompt giữ nguyên văn như tài liệu', () => {
  expect(featureDoc.replaceAll('\r\n', '\n')).toContain(AI_PROMPT);
});

test('F3: đọc đúng JSON mẫu', () => {
  expect(parseAiAnswer(json)).toEqual({
    ok: true,
    dishes: [
      {
        name: soup.name,
        category: 'canh',
        ingredients: soup.ingredients,
        prepSteps: soup.prep_steps,
        cookingSteps: soup.cooking_steps,
      },
    ],
  });
});

test('F3: chấp nhận ```json bao quanh, chữ thừa và ngoặc trước JSON', () => {
  expect(parseAiAnswer('```json\n' + json + '\n```').ok).toBe(true);
  expect(parseAiAnswer(`Đây là kết quả {nháp} của bạn:\n${json}\nChúc ngon miệng }`).ok).toBe(true);
  const tricky = { ...soup, name: 'Món "lạ" }{' };
  expect(parseAiAnswer(JSON.stringify({ dishes: [tricky] })).ok).toBe(true);
});

test('F3: bỏ trống bước và số lượng thì vẫn nhận', () => {
  const result = parseAiAnswer(
    '{"dishes":[{"name":"Rau","category":"rau","ingredients":[{"name":"rau"}]}]}',
  );
  expect(result.ok && result.dishes[0]).toMatchObject({
    ingredients: [{ name: 'rau', quantity: null, unit: null }],
    prepSteps: [],
  });
});

test('F3: chỉ ra đúng trường lỗi', () => {
  expect(errorsOf({ ...soup, name: undefined })).toEqual(['Món 2, tên: còn thiếu tên']);
  expect(errorsOf({ ...soup, category: 'sup' })[0]).toMatch(/^Món 2, loại món: /);
  expect(errorsOf({ ...soup, ingredients: [] })).toEqual([
    'Món 2, nguyên liệu: cần ít nhất 1 nguyên liệu',
  ]);
  expect(errorsOf({ ...soup, ingredients: [{ name: 'me', quantity: 'ít' }] })).toEqual([
    'Món 2, nguyên liệu 1, số lượng: phải là số lớn hơn 0 hoặc null',
  ]);
});

test('F3: không có JSON, JSON cụt hoặc thiếu dishes', () => {
  for (const pasted of ['', 'xin chào', json.slice(0, 40), '{}', '{"dishes":[]}']) {
    expect(parseAiAnswer(pasted).ok).toBe(false);
  }
});
