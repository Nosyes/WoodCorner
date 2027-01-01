import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Sheet } from '../../../components/ui/Modal';
import { Notice } from '../../../components/ui/Notice';
import { ErrorState, LoadingState } from '../../../components/ui/states';
import { TextField } from '../../../components/ui/TextField';
import { addDays, today } from '../../../lib/dates';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useCreateShoppingList, useShoppingSuggestions } from '../api/shoppingApi';
import { amountOf, emptyRow, readExtras, type ExtraRow } from '../items';

const text = strings.shopping;

export function CreateListSheet({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const create = useCreateShoppingList();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(() => addDays(today(), 6));
  const suggestions = useShoppingSuggestions(from, to);
  const [picked, setPicked] = useState<string[]>([]);
  const [rows, setRows] = useState<ExtraRow[]>([emptyRow]);

  const keyed = (suggestions.data ?? []).map((item) => ({
    ...item,
    key: `${item.name}|${item.unit ?? ''}`,
  }));
  const chosen = keyed.filter((item) => picked.includes(item.key));
  const extras = readExtras(rows);
  const count = chosen.length + (extras?.length ?? 0);
  const changeRow = (index: number, change: Partial<ExtraRow>) =>
    setRows(rows.map((row, other) => (other === index ? { ...row, ...change } : row)));

  return (
    <Sheet title={text.create} onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label={text.from}
          type="date"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <TextField
          label={text.to}
          type="date"
          value={to}
          min={from}
          onChange={(event) => setTo(event.target.value)}
        />
      </div>
      <h3 className="text-lg">{text.suggestions}</h3>
      {suggestions.isLoading ? (
        <LoadingState rows={2} />
      ) : suggestions.isError ? (
        <ErrorState error={suggestions.error} onRetry={() => void suggestions.refetch()} />
      ) : keyed.length === 0 ? (
        <p>{text.noSuggestions}</p>
      ) : (
        <ul className="grid gap-2">
          {keyed.map((item) => (
            <li key={item.key}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-card bg-card p-3 shadow-sm">
                <input
                  type="checkbox"
                  checked={picked.includes(item.key)}
                  onChange={(event) =>
                    setPicked(
                      event.target.checked
                        ? [...picked, item.key]
                        : picked.filter((key) => key !== item.key),
                    )
                  }
                  className="size-6 shrink-0 accent-pink"
                />
                <span className="min-w-0 flex-1 break-words">
                  <span className="font-bold">{item.name}</span> {amountOf(item)}
                  <span className="block text-sm">{text.usedIn(item.dishes.join(', '))}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <h3 className="text-lg">{text.extra}</h3>
      {rows.map((row, index) => (
        <div key={index} className="grid gap-2 rounded-card bg-card p-3 shadow-sm">
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <TextField
                label={text.item}
                value={row.name}
                onChange={(event) => changeRow(index, { name: event.target.value })}
              />
            </div>
            <button
              type="button"
              aria-label={text.removeItem(index + 1)}
              onClick={() => setRows(rows.filter((_, other) => other !== index))}
              className="size-11 shrink-0 cursor-pointer rounded-full bg-kitchen font-bold"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <TextField
              label={strings.dishes.quantity}
              inputMode="decimal"
              value={row.quantity}
              onChange={(event) => changeRow(index, { quantity: event.target.value })}
            />
            <TextField
              label={strings.dishes.unit}
              value={row.unit}
              onChange={(event) => changeRow(index, { unit: event.target.value })}
            />
          </div>
        </div>
      ))}
      <Button variant="secondary" onClick={() => setRows([...rows, emptyRow])}>
        {text.addItem}
      </Button>
      {extras === null && <Notice>{text.quantityInvalid}</Notice>}
      {create.error && <Notice>{errorMessage(create.error)}</Notice>}
      <Button
        disabled={extras === null || count === 0 || create.isPending}
        onClick={() =>
          create.mutate(
            { items: [...chosen, ...(extras ?? [])], from, to },
            { onSuccess: ({ list_id }) => void navigate(`/can-mua/${list_id}`) },
          )
        }
      >
        {text.send(count)}
      </Button>
    </Sheet>
  );
}
