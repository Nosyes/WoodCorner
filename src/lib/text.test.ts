import { expect, test } from 'vitest';
import { CATEGORIES, tierOf } from './catalog';
import { normalizeName } from './text';

test('so tên không dấu, không phân biệt hoa thường', () => {
  expect(normalizeName('  Phở   Bò ')).toBe('pho bo');
  expect(normalizeName('ĐẬU ĐỎ')).toBe('dau do');
  expect(normalizeName('cá'.normalize('NFD'))).toBe(normalizeName('cá'.normalize('NFC')));
});

test('mỗi category thuộc đúng một bậc', () => {
  expect(CATEGORIES.map(tierOf)).toEqual([
    'rainbow',
    'gold',
    'gold',
    'gold',
    'gold',
    'purple',
    'purple',
    'purple',
  ]);
});
