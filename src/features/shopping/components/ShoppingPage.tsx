import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { Tag } from '../../../components/ui/Tag';
import { dateTime } from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { useMemberName } from '../../auth';
import { useShoppingLists } from '../api/shoppingApi';
import { STATUS_TONES } from '../statusTones';
import { CreateListSheet } from './CreateListSheet';

const text = strings.shopping;

export function ShoppingPage() {
  const lists = useShoppingLists();
  const nameOf = useMemberName();
  const [creating, setCreating] = useState(false);

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-3xl">{strings.nav.shopping}</h1>
        <Button onClick={() => setCreating(true)}>{text.create}</Button>
      </div>
      {lists.isPending ? (
        <LoadingState />
      ) : lists.isError ? (
        <ErrorState error={lists.error} onRetry={() => void lists.refetch()} />
      ) : lists.data.length === 0 ? (
        <EmptyState title={text.empty} body={text.emptyBody} />
      ) : (
        <ul className="grid gap-3">
          {lists.data.map((list) => (
            <li key={list.id}>
              <Link to={`/can-mua/${list.id}`}>
                <Card className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-title text-lg font-bold">
                      {text.listTitle(list.items.length)}
                    </p>
                    <p className="text-sm">
                      {text.fromPerson(nameOf(list.createdBy), dateTime(list.createdAt))}
                    </p>
                    <p className="text-sm">
                      {text.progress(
                        list.items.filter((item) => item.bought).length,
                        list.items.length,
                      )}
                    </p>
                  </div>
                  <Tag tone={STATUS_TONES[list.status]}>{text.status[list.status]}</Tag>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {creating && <CreateListSheet onClose={() => setCreating(false)} />}
    </div>
  );
}
