import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { DishArt } from '../../../components/ui/DishArt';
import { Dialog } from '../../../components/ui/Modal';
import { Notice } from '../../../components/ui/Notice';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { CategoryTag, Tag } from '../../../components/ui/Tag';
import { longDate } from '../../../lib/dates';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useDishes, useSetDishStatus, type Dish } from '../api/dishesApi';
import { formatQuantity } from '../dishSchema';
import { DishForm } from './DishForm';

const text = strings.dishes;

export function DishDetailPage() {
  const { id } = useParams();
  const dishes = useDishes();
  const dish = dishes.data?.find((item) => item.id === id);

  return (
    <div className="grid gap-3">
      <Link to="/mon-an" className="inline-flex min-h-11 items-center underline">
        {text.backToList}
      </Link>
      {dish ? (
        <DishDetail dish={dish} />
      ) : dishes.isPending ? (
        <LoadingState />
      ) : dishes.isError ? (
        <ErrorState error={dishes.error} onRetry={() => void dishes.refetch()} />
      ) : (
        <EmptyState title={text.missing} />
      )}
    </div>
  );
}

function DishDetail({ dish }: { dish: Dish }) {
  const setStatus = useSetDishStatus();
  const [editing, setEditing] = useState(false);
  const [confirmDates, setConfirmDates] = useState<string[] | null>(null);

  const remove = (confirm: boolean) =>
    setStatus.mutate(
      { id: dish.id, active: false, confirm },
      {
        onSuccess: (result) =>
          setConfirmDates(result.status === 'needs_confirm' ? result.dates : null),
      },
    );

  return (
    <>
      <Card className="flex items-center gap-4">
        <DishArt name={dish.name} category={dish.category} className="size-24" />
        <div className="grid min-w-0 justify-items-start gap-1">
          <h1 className="text-3xl leading-tight break-words">{dish.name}</h1>
          <CategoryTag category={dish.category} />
          {!dish.active && <Tag tone="plain">{text.tabDeleted}</Tag>}
        </div>
      </Card>
      <Card>
        <h2 className="mb-1 text-xl">{text.ingredients}</h2>
        <ul>
          {dish.ingredients.map((item) => (
            <li key={item.name} className="flex justify-between gap-3 border-b border-kitchen py-2">
              <span className="min-w-0 break-words">{item.name}</span>
              <span>
                {[item.quantity === null ? null : formatQuantity(item.quantity), item.unit]
                  .filter(Boolean)
                  .join(' ')}
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Steps title={text.prepSteps} steps={dish.prepSteps} />
      <Steps title={text.cookingSteps} steps={dish.cookingSteps} />
      {setStatus.error && <Notice>{errorMessage(setStatus.error)}</Notice>}
      <div className="flex gap-3">
        {dish.active ? (
          <>
            <Button className="flex-1" onClick={() => setEditing(true)}>
              {text.edit}
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              disabled={setStatus.isPending}
              onClick={() => remove(false)}
            >
              {text.remove}
            </Button>
          </>
        ) : (
          <Button
            className="flex-1"
            disabled={setStatus.isPending}
            onClick={() => setStatus.mutate({ id: dish.id, active: true })}
          >
            {text.restore}
          </Button>
        )}
      </div>
      {editing && <DishForm dish={dish} onClose={() => setEditing(false)} />}
      {confirmDates && (
        <Dialog title={text.confirmRemove(dish.name)} onClose={() => setConfirmDates(null)}>
          <p>{text.confirmRemoveBody}</p>
          <ul className="list-inside list-disc">
            {confirmDates.map((date) => (
              <li key={date}>{longDate(date)}</li>
            ))}
          </ul>
          <Button disabled={setStatus.isPending} onClick={() => remove(true)}>
            {text.removeAnyway}
          </Button>
        </Dialog>
      )}
    </>
  );
}

function Steps({ title, steps }: { title: string; steps: string[] }) {
  if (steps.length === 0) return null;
  return (
    <Card>
      <h2 className="mb-1 text-xl">{title}</h2>
      <ol className="list-inside list-decimal">
        {steps.map((step, index) => (
          <li key={index} className="py-1 break-words">
            {step}
          </li>
        ))}
      </ol>
    </Card>
  );
}
