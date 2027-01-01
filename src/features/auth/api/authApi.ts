import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { initialAuthRedirect, supabase } from '../../../lib/supabase';

export { initialAuthRedirect };

/** Gọi lại ngay với phiên hiện tại, rồi mỗi khi phiên đổi. Trả về hàm huỷ theo dõi. */
export function subscribeToUserId(onChange: (userId: string | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    onChange(session?.user.id ?? null);
  });
  return () => data.subscription.unsubscribe();
}

/** Chỉ đăng xuất máy này, không đụng tới máy khác. */
export async function signOut(): Promise<void> {
  await supabase.auth.signOut({ scope: 'local' });
}

export function useSignIn() {
  return useMutation({
    mutationFn: async (input: { email: string; password: string }) => {
      const { error } = await supabase.auth.signInWithPassword(input);
      if (error) throw error;
    },
  });
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: async (email: string) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + import.meta.env.BASE_URL,
      });
      if (error) throw error;
    },
  });
}

export function useUpdatePassword() {
  return useMutation({
    mutationFn: async (password: string) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    },
  });
}

export const membersKey = ['members'] as const;

/** Hai người trong nhà. */
export function useMembers() {
  return useQuery({
    queryKey: membersKey,
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('id, display_name');
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateDisplayName() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase.rpc('update_display_name', { p_name: name });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: membersKey }),
  });
}

/** Tra tên hiển thị theo id. */
export function useMemberName(): (id: string) => string {
  const members = useMembers();
  return (id) => members.data?.find((member) => member.id === id)?.display_name ?? '';
}
