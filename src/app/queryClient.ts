import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { signOut } from '../features/auth';
import { toAppError } from '../lib/errors';

function handleError(error: unknown) {
  if (toAppError(error).code === 'NOT_MEMBER') void signOut();
}

export const createQueryClient = () =>
  new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      // 'always': mất mạng thì báo lỗi ngay thay vì chờ mãi ở khung xương.
      queries: { retry: 1, networkMode: 'always' },
      mutations: { networkMode: 'always' },
    },
  });
