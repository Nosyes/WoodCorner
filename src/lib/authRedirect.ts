/** Link đặt lại mật khẩu của Supabase quay về app kèm thông tin trong phần # của địa chỉ. */
export type AuthRedirect = 'recovery' | 'expired' | null;

export function parseAuthRedirect(hash: string): AuthRedirect {
  const params = new URLSearchParams(hash.replace(/^#\/?/, ''));
  if (params.has('error') || params.has('error_code')) return 'expired';
  if (params.has('access_token') && params.get('type') === 'recovery') return 'recovery';
  return null;
}
