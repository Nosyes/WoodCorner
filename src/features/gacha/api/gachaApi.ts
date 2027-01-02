import { useMutation, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { CATEGORIES, TIERS } from '../../../lib/catalog';
import { toAppError } from '../../../lib/errors';
import { supabase } from '../../../lib/supabase';
import type { GachaCard } from '../cards';

const cardSchema = z
  .object({
    position: z.number(),
    tier: z.enum(TIERS),
    is_pity: z.boolean(),
    bonus_of: z.number().nullable(),
    dish: z.object({ id: z.string(), name: z.string(), category: z.enum(CATEGORIES) }).nullable(),
    ingredient: z.object({ id: z.string(), name: z.string() }).nullable(),
  })
  .transform(({ position, tier, is_pity, bonus_of, dish, ingredient }, context): GachaCard => {
    const item = dish ?? (ingredient && { ...ingredient, category: null });
    if (!item) {
      context.addIssue({ code: 'custom', message: 'Card without item' });
      return z.NEVER;
    }
    return { position, tier, isPity: is_pity, bonusOf: bonus_of, ...item };
  });

const todaySchema = z.object({
  eyes_left: z.number(),
  pity_left: z.number(),
  cards: z.array(cardSchema),
});

/** Số mắt, bộ đếm bảo hiểm và các thẻ đã quay hôm nay, kèm cài đặt gacha. */
export function useGachaToday(enabled: boolean) {
  return useQuery({
    queryKey: ['gacha', 'today'],
    enabled,
    queryFn: async () => {
      const [today, settings] = await Promise.all([
        supabase.rpc('gacha_today'),
        supabase
          .from('gacha_settings')
          .select('daily_eyes, cost_one, cost_five, pity_threshold, pity_unit')
          .single(),
      ]);
      if (today.error) throw today.error;
      if (settings.error) throw settings.error;
      const { eyes_left, pity_left, cards } = todaySchema.parse(today.data);
      return {
        eyesLeft: eyes_left,
        pityLeft: pity_left,
        cards,
        dailyEyes: settings.data.daily_eyes,
        costs: { 1: settings.data.cost_one, 5: settings.data.cost_five },
        pityThreshold: settings.data.pity_threshold,
        countsRolls: settings.data.pity_unit === 'roll',
      };
    },
  });
}
export type GachaToday = NonNullable<ReturnType<typeof useGachaToday>['data']>;

export type RollSize = 1 | 5;

/** CD-09: mất mạng thì tự thử lại hai lần với cùng request_id, DB không trừ mắt thêm. */
export function useRollGacha() {
  return useMutation({
    retry: (failures, error) => failures < 2 && toAppError(error).code === 'NETWORK',
    mutationFn: async ({ count, requestId }: { count: RollSize; requestId: string }) => {
      const { data, error } = await supabase.rpc('roll_gacha', {
        p_count: count,
        p_request_id: requestId,
      });
      if (error) throw error;
      return todaySchema.parse(data).cards;
    },
  });
}
