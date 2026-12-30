import { createClient } from '@supabase/supabase-js';
import { parseAuthRedirect } from './authRedirect';
import type { Database } from './database.types';

// Đọc trước khi tạo client, vì client sẽ xoá phần # sau khi dùng xong.
export const initialAuthRedirect = parseAuthRedirect(window.location.hash);
if (initialAuthRedirect === 'expired') {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  // 'implicit' để mở link đặt lại mật khẩu ở máy khác vẫn dùng được.
  { auth: { flowType: 'implicit' } },
);
