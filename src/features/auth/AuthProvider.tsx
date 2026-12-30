import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LoadingState } from '../../components/ui/states';
import { initialAuthRedirect, subscribeToUserId } from './api/authApi';
import { AuthContext, type AuthState } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // undefined: chưa biết đã đăng nhập hay chưa.
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const [recovering, setRecovering] = useState(initialAuthRedirect === 'recovery');
  const previous = useRef<string | null | undefined>(undefined);

  useEffect(
    () =>
      subscribeToUserId((next) => {
        // Đổi người thì xoá dữ liệu đã tải của người trước.
        if (previous.current && previous.current !== next) queryClient.clear();
        previous.current = next;
        setUserId(next);
      }),
    [queryClient],
  );

  const value = useMemo<AuthState>(
    () => ({
      userId: userId ?? null,
      recovering: recovering && Boolean(userId),
      linkExpired: initialAuthRedirect === 'expired',
      finishRecovery: () => setRecovering(false),
    }),
    [userId, recovering],
  );

  // Chờ xong mới dựng router, vì Supabase còn đọc phần # của địa chỉ.
  if (userId === undefined) {
    return (
      <div className="mx-auto max-w-app p-4">
        <LoadingState />
      </div>
    );
  }
  return <AuthContext value={value}>{children}</AuthContext>;
}
