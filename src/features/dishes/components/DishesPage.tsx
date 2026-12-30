import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Chips } from '../../../components/ui/Chips';
import { DishArt } from '../../../components/ui/DishArt';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { CategoryTag } from '../../../components/ui/Tag';
import { CATEGORIES, type DishCategory } from '../../../lib/catalog';
import { strings } from '../../../lib/strings';
import { useDishes, useSetDishStatus } from '../api/dishesApi';
import { filterDishes } from '../filterDishes';
import { DishFilter } from './DishFilter';
import { DishForm } from './DishForm';

const text = strings.dishes;

export function DishesPage() {
  const dishes = useDishes();
  const setStatus = useSetDishStatus();
  const [tab, setTab] = useState<'active' | 'deleted'>('active');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<DishCategory | null>(null);
  const [adding, setAdding] = useState(false);

  const inTab = dishes.data?.filter((dish) => dish.active === (tab === 'active')) ?? [];
  const shown = filterDishes(inTab, search, category);
  const addButton = <Button onClick={() => setAdding(true)}>{text.add}</Button>;

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-3xl">{strings.nav.dishes}</h1>
        {addButton}
      </div>
      <Chips
        label={text.tabs}
        options={[
          { value: 'active', label: text.tabActive },
          { value: 'deleted', label: text.tabDeleted },
        ]}
        selected={[tab]}
        onToggle={setTab}
      />
      <DishFilter
        search={search}
        onSearch={setSearch}
        categories={CATEGORIES}
        category={category}
        onCategory={setCategory}
      />

      {dishes.isPending ? (
        <LoadingState />
      ) : dishes.isError ? (
        <ErrorState error={dishes.error} onRetry={() => void dishes.refetch()} />
      ) : inTab.length === 0 ? (
        tab === 'active' ? (
          <EmptyState title={text.emptyTitle} body={text.emptyBody} action={addButton} />
        ) : (
          <EmptyState title={text.noDeleted} />
        )
      ) : shown.length === 0 ? (
        <EmptyState title={text.notFound} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {shown.map((dish) => (
            <li
              key={dish.id}
              className="flex items-center gap-2 rounded-card bg-card p-3 shadow-sm"
            >
              <Link to={`/mon-an/${dish.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <DishArt name={dish.name} category={dish.category} />
                <span className="grid min-w-0 justify-items-start gap-1">
                  <span className="font-title text-lg leading-tight font-bold break-words">
                    {dish.name}
                  </span>
                  <CategoryTag category={dish.category} />
                </span>
              </Link>
              {!dish.active && (
                <Button
                  variant="secondary"
                  disabled={setStatus.isPending}
                  onClick={() => setStatus.mutate({ id: dish.id, active: true })}
                >
                  {text.restore}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {adding && <DishForm onClose={() => setAdding(false)} />}
    </div>
  );
}
