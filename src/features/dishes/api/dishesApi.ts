import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import type { DishCategory } from '../../../lib/catalog';
import { supabase } from '../../../lib/supabase';
import type { DishInput } from '../dishSchema';

export interface Dish {
  id: string;
  name: string;
  category: DishCategory;
  active: boolean;
  prepSteps: string[];
  cookingSteps: string[];
  ingredients: { name: string; quantity: number | null; unit: string | null }[];
}

const dishesKey = ['dishes'] as const;

/** Mọi món, kể cả món đã xoá, xếp theo tên. */
export function useDishes() {
  return useQuery({
    queryKey: dishesKey,
    queryFn: async (): Promise<Dish[]> => {
      const { data, error } = await supabase
        .from('dishes')
        .select(
          'id, name, category, status, prep_steps, cooking_steps, dish_ingredients(quantity, unit, position, ingredients(name))',
        );
      if (error) throw error;
      return data
        .map((row) => ({
          id: row.id,
          name: row.name,
          category: row.category,
          active: row.status === 'active',
          prepSteps: row.prep_steps,
          cookingSteps: row.cooking_steps,
          ingredients: row.dish_ingredients
            .toSorted((a, b) => a.position - b.position)
            .map(({ ingredients, quantity, unit }) => ({ name: ingredients.name, quantity, unit })),
        }))
        .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    },
  });
}

export function useIngredientNames() {
  return useQuery({
    queryKey: [...dishesKey, 'ingredient-names'],
    queryFn: async () => {
      const { data, error } = await supabase.from('ingredients').select('name').order('name');
      if (error) throw error;
      return data.map((row) => row.name);
    },
  });
}

export function useSaveDish() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dish: DishInput & { id?: string | undefined }) => {
      const { data, error } = await supabase.rpc('save_dish', { p_dish: dish });
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

const statusResult = z.discriminatedUnion('status', [
  z.object({ status: z.literal('ok') }),
  z.object({ status: z.literal('needs_confirm'), dates: z.array(z.string()) }),
]);

/** Xoá món đang có trong thực đơn sắp tới thì DB trả về các ngày cần xác nhận (MA-03). */
export function useSetDishStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; active: boolean; confirm?: boolean }) => {
      const { data, error } = await supabase.rpc('set_dish_status', {
        p_id: input.id,
        p_status: input.active ? 'active' : 'disabled',
        p_confirm: input.confirm ?? false,
      });
      if (error) throw error;
      return statusResult.parse(data);
    },
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
