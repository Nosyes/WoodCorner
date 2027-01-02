import type { Tier } from '../../../lib/catalog';

/** Màu nước, giọt bắn và pháo giấy theo bậc, chép từ prototype/rungrinh.html. */
export const TIER_COLORS: Record<Tier, readonly string[]> = {
  blue: ['#8EC5FF', '#C9E4FF', '#5DA3EA'],
  purple: ['#C3A6FF', '#E6DAFF', '#9B78EA'],
  gold: ['#FFD166', '#FFF0BF', '#F2AE2E'],
  rainbow: ['#FF9CAE', '#FFC08A', '#FFE08A', '#8EDDA4', '#8EC5FF', '#C3A6FF'],
};
