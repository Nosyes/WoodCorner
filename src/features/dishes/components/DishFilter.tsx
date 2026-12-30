import { Chips } from '../../../components/ui/Chips';
import { TextField } from '../../../components/ui/TextField';
import type { DishCategory } from '../../../lib/catalog';
import { strings } from '../../../lib/strings';

interface DishFilterProps {
  search: string;
  onSearch: (value: string) => void;
  categories: readonly DishCategory[];
  category: DishCategory | null;
  onCategory: (value: DishCategory | null) => void;
}

export function DishFilter({
  search,
  onSearch,
  categories,
  category,
  onCategory,
}: DishFilterProps) {
  return (
    <div className="grid gap-3">
      <TextField
        label={strings.dishes.search}
        type="search"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
      {categories.length > 1 && (
        <Chips
          scroll
          label={strings.dishes.category}
          options={categories.map((value) => ({ value, label: strings.categories[value] }))}
          selected={category ? [category] : []}
          onToggle={(value) => onCategory(value === category ? null : value)}
        />
      )}
    </div>
  );
}
