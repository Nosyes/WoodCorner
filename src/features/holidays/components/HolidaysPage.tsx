import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Dialog, Sheet } from '../../../components/ui/Modal';
import { Notice } from '../../../components/ui/Notice';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { Tag } from '../../../components/ui/Tag';
import { TextField } from '../../../components/ui/TextField';
import { longDate, today } from '../../../lib/dates';
import { errorMessage, toAppError } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import {
  useDeleteHoliday,
  useHolidays,
  useImportHolidays,
  useSaveHoliday,
  type Holiday,
} from '../api/holidaysApi';
import { parseHolidayLines } from '../parseHolidayLines';

const text = strings.holidays;

type OpenPanel =
  | { kind: 'form'; holiday: Holiday | null }
  | { kind: 'paste' }
  | { kind: 'remove'; holiday: Holiday };

export function HolidaysPage() {
  const holidays = useHolidays();
  const [year, setYear] = useState(() => Number(today().slice(0, 4)));
  const [panel, setPanel] = useState<OpenPanel | null>(null);
  const close = () => setPanel(null);
  const shown = holidays.data?.filter((item) => item.date.startsWith(`${year}-`)) ?? [];

  return (
    <div className="grid gap-3">
      <h1 className="text-3xl">{strings.nav.holidays}</h1>
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          aria-label={text.previousYear}
          onClick={() => setYear(year - 1)}
        >
          ←
        </Button>
        <span className="font-title text-2xl font-extrabold">{year}</span>
        <Button variant="secondary" aria-label={text.nextYear} onClick={() => setYear(year + 1)}>
          →
        </Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button className="flex-1" onClick={() => setPanel({ kind: 'form', holiday: null })}>
          {text.add}
        </Button>
        <Button className="flex-1" variant="secondary" onClick={() => setPanel({ kind: 'paste' })}>
          {text.paste}
        </Button>
      </div>

      {holidays.isPending ? (
        <LoadingState />
      ) : holidays.isError ? (
        <ErrorState error={holidays.error} onRetry={() => void holidays.refetch()} />
      ) : shown.length === 0 ? (
        <EmptyState title={text.empty(year)} body={text.emptyBody} />
      ) : (
        <ul className="grid gap-3">
          {shown.map((holiday) => (
            <li key={holiday.id}>
              <Card className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-title text-lg font-bold break-words">{holiday.name}</p>
                  <p>
                    {longDate(holiday.date)}{' '}
                    {holiday.official && <Tag tone="mint">{text.official}</Tag>}
                  </p>
                </div>
                <div>
                  <Button variant="link" onClick={() => setPanel({ kind: 'form', holiday })}>
                    {text.edit}
                  </Button>
                  <Button variant="link" onClick={() => setPanel({ kind: 'remove', holiday })}>
                    {text.remove}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {panel?.kind === 'form' && (
        <HolidayForm
          holiday={panel.holiday}
          onClose={close}
          onSaved={(date) => {
            setYear(Number(date.slice(0, 4)));
            close();
          }}
        />
      )}
      {panel?.kind === 'paste' && <PasteForm onClose={close} />}
      {panel?.kind === 'remove' && <RemoveDialog holiday={panel.holiday} onClose={close} />}
    </div>
  );
}

interface HolidayFormProps {
  holiday: Holiday | null;
  onClose: () => void;
  onSaved: (date: string) => void;
}

function HolidayForm({ holiday, onClose, onSaved }: HolidayFormProps) {
  const save = useSaveHoliday();
  const [date, setDate] = useState(holiday?.date ?? '');
  const [name, setName] = useState(holiday?.name ?? '');
  const [submitted, setSubmitted] = useState(false);
  const error = save.error ? toAppError(save.error) : null;

  return (
    <Sheet title={holiday ? text.editTitle : text.add} onClose={onClose}>
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          if (date && name.trim())
            save.mutate({ holiday, date, name }, { onSuccess: () => onSaved(date) });
        }}
      >
        <TextField
          label={text.date}
          type="date"
          value={date}
          error={submitted && !date ? text.dateRequired : undefined}
          onChange={(event) => setDate(event.target.value)}
        />
        <TextField
          label={text.name}
          value={name}
          error={submitted && !name.trim() ? text.nameRequired : undefined}
          onChange={(event) => setName(event.target.value)}
        />
        {error && (
          <Notice>
            {error.code === 'VALIDATION' ? text.dateTaken : strings.errors[error.code]}
          </Notice>
        )}
        <Button type="submit" disabled={save.isPending}>
          {text.save}
        </Button>
      </form>
    </Sheet>
  );
}

function PasteForm({ onClose }: { onClose: () => void }) {
  const importRows = useImportHolidays();
  const [value, setValue] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  const submit = () => {
    const { rows, invalidLines } = parseHolidayLines(value);
    if (invalidLines.length > 0) return setProblem(text.pasteInvalid(invalidLines.join(', ')));
    if (rows.length === 0) return setProblem(text.pasteEmpty);
    setProblem(null);
    importRows.mutate(rows);
  };

  return (
    <Sheet title={text.paste} onClose={onClose}>
      <label className="grid gap-1 font-bold">
        {text.pasteLabel}
        <textarea
          rows={8}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="rounded-card border-2 border-kitchen bg-card p-3 font-semibold"
        />
      </label>
      {problem && <Notice>{problem}</Notice>}
      {importRows.error && <Notice>{errorMessage(importRows.error)}</Notice>}
      {importRows.isSuccess && <p role="status">{text.imported(importRows.data)}</p>}
      <Button disabled={importRows.isPending} onClick={submit}>
        {text.pasteSave}
      </Button>
    </Sheet>
  );
}

function RemoveDialog({ holiday, onClose }: { holiday: Holiday; onClose: () => void }) {
  const remove = useDeleteHoliday();
  return (
    <Dialog title={text.confirmRemove(holiday.name)} onClose={onClose}>
      {remove.error && <Notice>{errorMessage(remove.error)}</Notice>}
      <Button
        disabled={remove.isPending}
        onClick={() => remove.mutate(holiday.id, { onSuccess: onClose })}
      >
        {text.remove}
      </Button>
    </Dialog>
  );
}
