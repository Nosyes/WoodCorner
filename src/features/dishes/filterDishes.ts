import type { DishCategory } from '../../lib/catalog';
import { normalizeName } from '../../lib/text';
import type { Dish } from './api/dishesApi';

/** Tìm theo tên món hoặc tên nguyên liệu, không cần gõ dấu. */
export function filterDishes(
  dishes: Dish[],
  search: string,
  category: DishCategory | null,
): Dish[] {
  const query = normalizeName(search);
  return dishes.filter(
    (dish) =>
      (category === null || dish.category === category) &&
      (query === '' ||
        [dish.name, ...dish.ingredients.map((item) => item.name)].some((name) =>
          normalizeName(name).includes(query),
        )),
  );
}
