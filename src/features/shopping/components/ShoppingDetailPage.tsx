import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { Card } from '../../../components/ui/Card';
import { Notice } from '../../../components/ui/Notice';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { Tag } from '../../../components/ui/Tag';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useAuth } from '../../auth';
import { EntityTimeline, useMarkEntityRead } from '../../notifications';
import {
  useMarkListSeen,
  useShoppingLists,
  useToggleBought,
  type ShoppingList,
} from '../api/shoppingApi';
import { amountOf } from '../items';
import { STATUS_TONES } from '../statusTones';

const text = strings.shopping;

export function ShoppingDetailPage() {
  const { id } = useParams();
  const lists = useShoppingLists();
  const list = lists.data?.find((item) => item.id === id);
  return (
    <div className="grid gap-3">
      <Link to="/can-mua" className="inline-flex min-h-11 items-center underline">
        {text.backToList}
      </Link>
      {list ? (
        <ShoppingDetail key={list.id} list={list} />
      ) : lists.isPending ? (
        <LoadingState />
      ) : lists.isError ? (
        <ErrorState error={lists.error} onRetry={() => void lists.refetch()} />
      ) : (
        <EmptyState title={text.missing} />
      )}
    </div>
  );
}

function ShoppingDetail({ list }: { list: ShoppingList }) {
  const { userId } = useAuth();
  const toggle = useToggleBought();
  const isRecipient = list.recipientId === userId;

  const { mutate: markSeen } = useMarkListSeen();
  const unseen = isRecipient && list.status === 'sent';
  useEffect(() => {
    if (unseen) markSeen(list.id);
  }, [unseen, list.id, markSeen]);
  useMarkEntityRead(list.id);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">{text.listTitle(list.items.length)}</h1>
        <Tag tone={STATUS_TONES[list.status]}>{text.status[list.status]}</Tag>
      </div>
      {!isRecipient && list.status !== 'bought' && <p>{text.onlyRecipient}</p>}
      {toggle.error && <Notice>{errorMessage(toggle.error)}</Notice>}
      <Card>
        <ul>
          {list.items.map((item) => (
            <li key={item.id} className="border-b border-kitchen last:border-0">
              <label className="flex min-h-12 items-center gap-3 py-2 has-enabled:cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.bought}
                  disabled={!isRecipient || toggle.isPending}
                  onChange={(event) =>
                    toggle.mutate({ itemId: item.id, bought: event.target.checked })
                  }
                  className="size-6 shrink-0 accent-pink"
                />
                <span className={`min-w-0 flex-1 break-words ${item.bought ? 'line-through' : ''}`}>
                  {item.name}
                </span>
                <span>{amountOf(item)}</span>
              </label>
            </li>
          ))}
        </ul>
      </Card>
      <EntityTimeline entityId={list.id} />
    </>
  );
}
