import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { CATEGORIES, SLOT_ORDER, type DishCategory, type MealSlot } from '../../../lib/catalog';
import { addDays } from '../../../lib/dates';
import { supabase } from '../../../lib/supabase';
import { useDeliverMail } from '../../notifications';

export interface Menu {
  id: string;
  date: string;
  slot: MealSlot;
  dishes: { id: string; name: string; category: DishCategory; active: boolean }[];
}

/** Thực đơn đang hiệu lực trong tuần bắt đầu từ `start`. */
export function useWeekMenus(start: string) {
  return useQuery({
    queryKey: ['menus', start],
    queryFn: async (): Promise<Menu[]> => {
      const { data, error } = await supabase
        .from('menus')
        .select('id, meal_date, slot, menu_items(position, dishes(id, name, category, status))')
        .eq('status', 'active')
        .gte('meal_date', start)
        .lte('meal_date', addDays(start, 6))
        .order('created_at');
      if (error) throw error;
      return data.map((row) => ({
        id: row.id,
        date: row.meal_date,
        slot: row.slot,
        dishes: row.menu_items
          .toSorted((a, b) => a.position - b.position)
          .map(({ dishes: { id, name, category, status } }) => ({
            id,
            name,
            category,
            active: status === 'active',
          })),
      }));
    },
  });
}

const menuKey = { meal_date: z.string(), slot: z.enum(SLOT_ORDER) };

const suggestion = z.object({
  menus: z.array(z.object({ ...menuKey, dish_ids: z.array(z.string()) })),
  warnings: z.array(
    z.object({
      ...menuKey,
      category: z.enum(CATEGORIES),
      reason: z.enum(['not_enough', 'repeated']),
    }),
  ),
});
export type SuggestionWarning = z.infer<typeof suggestion>['warnings'][number];

export function useSuggestMenus() {
  return useMutation({
    mutationFn: async (input: { dates: string[]; slots: MealSlot[]; special: boolean }) => {
      const { data, error } = await supabase.rpc('suggest_menus', {
        p_dates: input.dates,
        p_slots: input.slots,
        p_include_special: input.special,
      });
      if (error) throw error;
      return suggestion.parse(data);
    },
  });
}

export const menuConflictSchema = z.object({
  ...menuKey,
  existing: z.array(
    z.object({
      menu_id: z.string().nullable(),
      slot: z.enum(SLOT_ORDER),
      dishes: z.array(z.object({ id: z.string(), name: z.string() })),
    }),
  ),
});
export type MenuConflict = z.infer<typeof menuConflictSchema>;

const saveResult = z.discriminatedUnion('status', [
  z.object({ status: z.literal('conflict'), conflicts: z.array(menuConflictSchema) }),
  z.object({
    status: z.literal('saved'),
    menu_ids: z.array(z.string()),
    skipped: z.array(z.object(menuKey)),
  }),
]);
export type SavedMenus = Extract<z.infer<typeof saveResult>, { status: 'saved' }>;

export interface Resolution {
  meal_date: string;
  slot: MealSlot;
  keep: 'old' | 'new';
}

export interface SaveMenusInput {
  menus: { meal_date: string; slot: MealSlot; dish_ids: string[] }[];
  resolutions: Resolution[];
  source: 'manual' | 'random' | 'gacha';
}

export function useSaveMenus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ menus, resolutions, source }: SaveMenusInput) => {
      const { data, error } = await supabase.rpc('save_menus', {
        p_menus: menus,
        p_resolutions: resolutions.map((item) => ({ ...item })),
        p_source: source,
      });
      if (error) throw error;
      return saveResult.parse(data);
    },
    // Lỗi cũng tải lại, vì có thể người kia vừa xoá món hoặc đổi thực đơn.
    onSettled: () => queryClient.invalidateQueries(),
  });
}

/** Báo cho người còn lại về các thực đơn vừa lưu, kèm mail. */
export function useShareMenus() {
  const deliver = useDeliverMail();
  return useMutation({
    mutationFn: async (menuIds: string[]) => {
      const { data, error } = await supabase.rpc('share_menus', { p_menu_ids: menuIds });
      if (error) throw error;
      return data;
    },
    onSuccess: deliver,
  });
}
