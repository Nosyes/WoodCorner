import { expect, test } from 'vitest';
import { amountOf, emptyRow, readExtras } from './items';

test('F6: đọc dòng nhập tay, bỏ dòng trống, báo số lượng sai', () => {
  expect(readExtras([emptyRow, { name: ' Muối ', quantity: '1,5', unit: 'gói' }])).toEqual([
    { name: 'Muối', quantity: 1.5, unit: 'gói' },
  ]);
  expect(readExtras([{ name: 'Muối', quantity: 'nhiều', unit: '' }])).toBeNull();
});

test('F6: hiện số lượng và đơn vị', () => {
  expect(amountOf({ name: 'x', quantity: 1.5, unit: 'kg' })).toBe('1,5 kg');
  expect(amountOf({ name: 'x', quantity: null, unit: null })).toBe('');
});
