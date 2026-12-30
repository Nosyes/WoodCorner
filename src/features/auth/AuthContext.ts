import { createContext, useContext } from 'react';

export interface AuthState {
  /** null khi chưa đăng nhập. */
  userId: string | null;
  /** Đang mở app từ link đặt lại mật khẩu. */
  recovering: boolean;
  /** Link đặt lại mật khẩu đã hết hạn. */
  linkExpired: boolean;
  finishRecovery: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
