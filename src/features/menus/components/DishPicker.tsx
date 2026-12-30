import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { DishArt } from '../../../components/ui/DishArt';
import { Sheet } from '../../../components/ui/Modal';
import { ErrorState, LoadingState } from '../../../components/ui/states';
import { CategoryTag } from '../../../components/ui/Tag';
import { CATEGORIES, type DishCategory, type MealSlot } from '../../../lib/catalog';
import { strings } from '../../../lib/strings';
import { DishFilter, filterDishes, useDishes } from '../../dishes';
import { fitsSlot } from '../drafts';

interface DishPickerProps {
  slot: MealSlot;
  selected: string[];
  initialCategory: DishCategory | null;
  onPick: (id: string) => void;
  onClose: () => void;
}

export function DishPicker({ slot, selected, initialCategory, onPick, onClose }: DishPickerProps) {
  const dishes = useDishes();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const usable = dishes.data?.filter((dish) => dish.active && fitsSlot(slot, dish.category)) ?? [];
  const shown = filterDishes(usable, search, category);

  return (
    <Sheet title={strings.menus.pickTitle} onClose={onClose}>
      <DishFilter
        search={search}
        onSearch={setSearch}
        categories={CATEGORIES.filter((item) => fitsSlot(slot, item))}
        category={category}
        onCategory={setCategory}
      />
      {dishes.isPending ? (
        <LoadingState />
      ) : dishes.isError ? (
        <ErrorState error={dishes.error} onRetry={() => void dishes.refetch()} />
      ) : shown.length === 0 ? (
        <p>{strings.menus.pickEmpty}</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {shown.map((dish) => (
            <li key={dish.id}>
              <button
                type="button"
                aria-pressed={selected.includes(dish.id)}
                onClick={() => onPick(dish.id)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-card border-4 border-card bg-card p-2 text-left shadow-sm aria-pressed:border-pink"
              >
                <DishArt name={dish.name} category={dish.category} className="size-12" />
                <span className="min-w-0 flex-1 font-bold break-words">{dish.name}</span>
                <CategoryTag category={dish.category} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button className="sticky bottom-3" onClick={onClose}>
        {strings.menus.pickDone}
      </Button>
    </Sheet>
  );
}
