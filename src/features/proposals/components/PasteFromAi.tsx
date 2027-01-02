import { useId, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { DishArt } from '../../../components/ui/DishArt';
import { Sheet } from '../../../components/ui/Modal';
import { Tag } from '../../../components/ui/Tag';
import { strings } from '../../../lib/strings';
import type { DishContent } from '../../dishes';
import { AI_PROMPT, parseAiAnswer } from '../aiImport';
import { ProposalComposer } from './ProposalComposer';

const text = strings.aiImport;
const box = 'w-full rounded-card border-2 border-kitchen bg-card p-3';

/** F3: người dùng tự hỏi AI rồi dán kết quả vào đây. App không gọi AI nào. */
export function PasteFromAi({ onClose }: { onClose: () => void }) {
  const id = useId();
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  const [pasted, setPasted] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [dishes, setDishes] = useState<DishContent[] | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [sent, setSent] = useState<number[]>([]);

  const copy = () =>
    navigator.clipboard.writeText(AI_PROMPT).then(
      () => setCopied('yes'),
      () => setCopied('failed'),
    );

  const read = () => {
    const answer = parseAiAnswer(pasted);
    if (!answer.ok) return setErrors(answer.errors);
    setErrors([]);
    setDishes(answer.dishes);
    setSent([]);
    setChosen(answer.dishes.length === 1 ? 0 : null);
  };

  const dish = chosen === null ? undefined : dishes?.[chosen];
  if (dishes && dish && chosen !== null) {
    return (
      <ProposalComposer
        type="dish"
        initial={{ type: 'dish', dish }}
        onSent={() => setSent((current) => [...current, chosen])}
        onClose={() => {
          if (dishes.length > 1) return setChosen(null);
          if (sent.includes(chosen)) return onClose();
          // Chưa gửi thì quay lại, đoạn đã dán vẫn còn.
          setDishes(null);
        }}
      />
    );
  }

  if (dishes) {
    return (
      <Sheet title={text.chooseTitle} onClose={onClose}>
        <ul className="grid gap-2">
          {dishes.map((item, index) => (
            <li key={index}>
              <button
                type="button"
                disabled={sent.includes(index)}
                onClick={() => setChosen(index)}
                className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-card bg-card p-2 text-left font-bold shadow-sm disabled:cursor-default"
              >
                <DishArt name={item.name} category={item.category} className="size-12" />
                <span className="min-w-0 flex-1 break-words">{item.name}</span>
                {sent.includes(index) && <Tag tone="mint">{text.sent}</Tag>}
              </button>
            </li>
          ))}
        </ul>
        <Button variant="secondary" onClick={() => setDishes(null)}>
          {text.back}
        </Button>
      </Sheet>
    );
  }

  return (
    <Sheet title={text.title} onClose={onClose}>
      <p>{text.guide}</p>
      <Button variant="secondary" onClick={() => void copy()}>
        {text.copy}
      </Button>
      {copied === 'yes' && <p role="status">{text.copied}</p>}
      {copied === 'failed' && (
        <label className="grid gap-1">
          {text.copyFailed}
          <textarea
            readOnly
            rows={6}
            value={AI_PROMPT}
            onFocus={(event) => event.target.select()}
            className={box}
          />
        </label>
      )}
      <label htmlFor={id} className="font-bold">
        {text.paste}
      </label>
      <textarea
        id={id}
        rows={8}
        value={pasted}
        aria-invalid={errors.length > 0}
        aria-describedby={errors.length > 0 ? `${id}-errors` : undefined}
        onChange={(event) => setPasted(event.target.value)}
        className={`${box} aria-invalid:border-pink-shadow`}
      />
      {errors.length > 0 && (
        <div id={`${id}-errors`} role="alert" className="rounded-card bg-kitchen px-4 py-2">
          <p>{text.errorTitle}</p>
          <ul className="list-inside list-disc break-words">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}
      <Button disabled={pasted.trim() === ''} onClick={read}>
        {text.read}
      </Button>
    </Sheet>
  );
}
