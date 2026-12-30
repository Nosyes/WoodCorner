import { expect, test } from 'vitest';
import databaseDoc from '../../docs/05-database.md?raw';
import { DB_ERROR_CODES, errorMessage, toAppError } from './errors';
import { strings } from './strings';

test('mọi mã lỗi trong docs/05-database.md đều có câu tiếng Việt', () => {
  const section = databaseDoc.split('## 3. Quy ước lỗi')[1]?.split('## 4.')[0] ?? '';
  const documented = [...section.matchAll(/^\| `([A-Z_]+)`/gm)].map((match) => match[1]);
  expect(documented.length).toBeGreaterThan(0);
  expect([...DB_ERROR_CODES].sort()).toEqual(documented.sort());
  for (const code of DB_ERROR_CODES) {
    expect(errorMessage({ message: code })).toBe(strings.errors[code]);
  }
});

test('đọc detail của lỗi DB', () => {
  expect(toAppError({ message: 'VALIDATION', details: '{"field":"name"}' })).toEqual({
    code: 'VALIDATION',
    detail: { field: 'name' },
  });
  expect(toAppError({ message: 'VALIDATION', details: 'hỏng' }).detail).toBeNull();
});

test('nhận ra lỗi đăng nhập, mất mạng và lỗi lạ', () => {
  expect(toAppError({ code: 'invalid_credentials', message: 'x' }).code).toBe('INVALID_LOGIN');
  expect(toAppError(new TypeError('Failed to fetch')).code).toBe('NETWORK');
  expect(toAppError({ message: 'TypeError: Failed to fetch' }).code).toBe('NETWORK');
  expect(toAppError(null).code).toBe('UNKNOWN');
});
