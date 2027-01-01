import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { supabase } from '../../../lib/supabase';
import { useDeliverMail } from '../../notifications';

export interface ShoppingItem {
  name: string;
  quantity: number | null;
  unit: string | null;
}

export interface ShoppingList {
  id: string;
  status: 'sent' | 'seen' | 'bought';
  createdBy: string;
  recipientId: string;
  createdAt: string;
  items: (ShoppingItem & { id: string; bought: boolean })[];
}

const listsKey = ['shopping-lists'] as const;
const statusSchema = z.enum(['sent', 'seen', 'bought']);

export function useShoppingLists() {
  return useQuery({
    queryKey: listsKey,
    queryFn: async (): Promise<ShoppingList[]> => {
      const { data, error } = await supabase
        .from('shopping_lists')
        .select(
          'id, status, created_by, recipient_id, created_at, shopping_items(id, name, quantity, unit, is_bought, position)',
        )
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map((row) => ({
        id: row.id,
        status: statusSchema.parse(row.status),
        createdBy: row.created_by,
        recipientId: row.recipient_id,
        createdAt: row.created_at,
        items: row.shopping_items
          .toSorted((a, b) => a.position - b.position)
          .map(({ id, name, quantity, unit, is_bought: bought }) => ({
            id,
            name,
            quantity,
            unit,
            bought,
          })),
      }));
    },
  });
}

const suggestions = z.array(
  z.object({
    name: z.string(),
    quantity: z.number().nullable(),
    unit: z.string().nullable(),
    dishes: z.array(z.string()),
  }),
);

export function useShoppingSuggestions(from: string, to: string) {
  return useQuery({
    queryKey: ['shopping-suggestions', from, to],
    enabled: from !== '' && to !== '' && from <= to,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('shopping_suggestions', {
        p_from: from,
        p_to: to,
      });
      if (error) throw error;
      return suggestions.parse(data);
    },
  });
}

const createResult = z.object({ list_id: z.string(), event_id: z.string() });

export function useCreateShoppingList() {
  const queryClient = useQueryClient();
  const deliver = useDeliverMail();
  return useMutation({
    mutationFn: async (input: { items: ShoppingItem[]; from: string; to: string }) => {
      const { data, error } = await supabase.rpc('create_shopping_list', {
        p_items: input.items.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
        ...(input.from && input.to ? { p_from: input.from, p_to: input.to } : {}),
      });
      if (error) throw error;
      return createResult.parse(data);
    },
    onSuccess: async ({ event_id }) => {
      deliver(event_id);
      await queryClient.invalidateQueries({ queryKey: listsKey });
    },
  });
}

export function useMarkListSeen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('mark_list_seen', { p_list_id: id });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export function useToggleBought() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { itemId: string; bought: boolean }) => {
      const { error } = await supabase.rpc('toggle_bought', {
        p_item_id: input.itemId,
        p_value: input.bought,
      });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries(),
  });
}
