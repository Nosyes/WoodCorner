import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../auth';
import { parseEvent, type AppEvent } from '../eventText';

const eventsKey = ['events'] as const;
const COLUMNS =
  'id, entity_type, entity_id, event, actor_id, recipient_id, payload, read_at, mail_status, created_at';

/** 200 sự kiện mới nhất mình gửi hoặc nhận. Mỗi phút tải lại để chuông cập nhật. */
export function useEvents() {
  return useQuery({
    queryKey: eventsKey,
    refetchInterval: 60_000,
    queryFn: async (): Promise<AppEvent[]> => {
      const { data, error } = await supabase
        .from('events')
        .select(COLUMNS)
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;
      return data.flatMap((row) => parseEvent(row) ?? []);
    },
  });
}

/** Các bước đã xảy ra với một đề xuất hay danh sách, cũ trước. */
export function useEntityEvents(entityId: string) {
  return useQuery({
    queryKey: [...eventsKey, entityId],
    queryFn: async (): Promise<AppEvent[]> => {
      const { data, error } = await supabase
        .from('events')
        .select(COLUMNS)
        .eq('entity_id', entityId)
        .order('created_at');
      if (error) throw error;
      return data.flatMap((row) => parseEvent(row) ?? []);
    },
  });
}

export function useMarkEventsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.rpc('mark_events_read', { p_ids: ids });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventsKey }),
  });
}

/** Đang xem một đề xuất hay danh sách thì các thông báo của nó coi như đã đọc. */
export function useMarkEntityRead(entityId: string) {
  const { userId } = useAuth();
  const { data } = useEvents();
  const { mutate } = useMarkEventsRead();
  const unread = (data ?? [])
    .filter((event) => event.entityId === entityId && event.recipientId === userId && !event.read)
    .map((event) => event.id)
    .join();
  useEffect(() => {
    if (unread) mutate(unread.split(','));
  }, [unread, mutate]);
}

/**
 * Nhờ Edge Function gửi mail cho sự kiện vừa tạo. Không chờ và không báo lỗi tại chỗ:
 * dữ liệu đã lưu rồi, trạng thái mail xem ở màn Thông báo.
 */
export function useDeliverMail(): (eventId: string) => void {
  const queryClient = useQueryClient();
  return useCallback(
    (eventId) => {
      void supabase.functions
        .invoke('send-mail', { body: { event_id: eventId } })
        .catch(() => undefined)
        .finally(() => void queryClient.invalidateQueries({ queryKey: eventsKey }));
    },
    [queryClient],
  );
}

export function useResendMail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase.rpc('request_resend', { p_event_id: eventId });
      if (error) throw error;
      await supabase.functions.invoke('send-mail', { body: { event_id: eventId } });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: eventsKey }),
  });
}
