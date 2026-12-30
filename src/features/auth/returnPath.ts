/** Màn cần quay về sau khi đăng nhập. Mặc định là Lịch. */
export function returnPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const { from } = state;
    if (typeof from === 'string' && from.startsWith('/') && from !== '/') return from;
  }
  return '/lich';
}
