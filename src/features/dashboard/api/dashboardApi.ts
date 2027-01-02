import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { CATEGORIES, TIERS } from '../../../lib/catalog';
import { supabase } from '../../../lib/supabase';

const count = z.number();
const usedDishes = z.array(
  z.object({ id: z.string(), name: z.string(), category: z.enum(CATEGORIES), count }),
);

const dashboardSchema = z.object({
  by_category: z.array(z.object({ category: z.enum(CATEGORIES), count })),
  top: usedDishes,
  bottom: usedDishes,
  per_user: z.array(
    z.object({ id: z.string(), name: z.string(), dishes: count, proposals: count }),
  ),
  gacha: z.array(z.object({ tier: z.enum(TIERS), count })),
});
export type UsedDish = z.infer<typeof usedDishes>[number];

export function useDashboard({ from, to }: { from: string; to: string }) {
  return useQuery({
    queryKey: ['dashboard', from, to],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_dashboard', { p_from: from, p_to: to });
      if (error) throw error;
      return dashboardSchema.parse(data);
    },
  });
}
