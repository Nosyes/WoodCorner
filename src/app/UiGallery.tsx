import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DishArt } from '../components/ui/DishArt';
import { Dialog, Sheet } from '../components/ui/Modal';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/states';
import { CategoryTag, TierTag } from '../components/ui/Tag';
import { TextField } from '../components/ui/TextField';
import { CATEGORIES, TIERS } from '../lib/catalog';
import { strings } from '../lib/strings';

const text = strings.gallery;

/** Trang xem thử các thành phần, chỉ mở được khi có ?debug=1. */
export default function UiGallery() {
  const [open, setOpen] = useState<'dialog' | 'sheet' | null>(null);
  const close = () => setOpen(null);
  return (
    <main className="mx-auto grid max-w-app gap-4 p-4">
      <h1 className="text-3xl">{text.title}</h1>
      <Card className="flex flex-wrap gap-3">
        <Button onClick={() => setOpen('dialog')}>{text.dialog}</Button>
        <Button variant="secondary" onClick={() => setOpen('sheet')}>
          {text.sheet}
        </Button>
        <Button variant="link">{text.link}</Button>
        <Button disabled>{text.disabled}</Button>
      </Card>
      <Card className="flex flex-wrap gap-2">
        {TIERS.map((tier) => (
          <TierTag key={tier} tier={tier} />
        ))}
      </Card>
      <Card className="grid grid-cols-3 gap-3 text-center sm:grid-cols-5">
        {CATEGORIES.map((category) => (
          <div key={category} className="grid justify-items-center gap-1">
            <DishArt name="" category={category} className="size-20" />
            <CategoryTag category={category} />
          </div>
        ))}
        {text.sampleDishes.map((name) => (
          <div key={name} className="grid justify-items-center gap-1">
            <DishArt name={name} category={null} className="size-20" />
            {name}
          </div>
        ))}
      </Card>
      <Card>
        <TextField label={strings.auth.email} error={strings.auth.emailInvalid} />
      </Card>
      <LoadingState rows={1} />
      <EmptyState title={strings.common.comingSoonTitle} body={strings.common.comingSoonBody} />
      <ErrorState error={null} onRetry={() => undefined} />
      {open === 'dialog' && (
        <Dialog title={text.dialog} onClose={close}>
          <Button onClick={close}>{strings.common.close}</Button>
        </Dialog>
      )}
      {open === 'sheet' && (
        <Sheet title={text.sheet} onClose={close}>
          <Button onClick={close}>{strings.common.close}</Button>
        </Sheet>
      )}
    </main>
  );
}
