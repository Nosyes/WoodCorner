import { expect, test } from 'vitest';
import { parseAuthRedirect } from './authRedirect';

test('nhận ra link đặt lại mật khẩu và link hết hạn', () => {
  expect(parseAuthRedirect('#access_token=a&refresh_token=b&type=recovery')).toBe('recovery');
  expect(parseAuthRedirect('#error=access_denied&error_code=otp_expired')).toBe('expired');
});

test('đường dẫn thường của app không bị nhầm', () => {
  for (const hash of ['', '#/', '#/lich?tuan=2027-01-04', '#/de-xuat/abc'])
    expect(parseAuthRedirect(hash)).toBeNull();
});
