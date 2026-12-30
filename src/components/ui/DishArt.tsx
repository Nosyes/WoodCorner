import type { DishCategory } from '../../lib/catalog';
import { dishMarkup } from './art/dishes';

interface DishArtProps {
  name: string;
  /** null là nguyên liệu. */
  category: DishCategory | null;
  className?: string;
}

export function DishArt({ name, category, className = 'size-16' }: DishArtProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      dangerouslySetInnerHTML={{ __html: dishMarkup(name, category) }}
    />
  );
}
