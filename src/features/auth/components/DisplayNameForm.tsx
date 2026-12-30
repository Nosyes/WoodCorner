import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Notice } from '../../../components/ui/Notice';
import { TextField } from '../../../components/ui/TextField';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useMembers, useUpdateDisplayName } from '../api/authApi';
import { useAuth } from '../AuthContext';

export function DisplayNameForm() {
  const { userId } = useAuth();
  const current = useMembers().data?.find((member) => member.id === userId)?.display_name ?? '';
  const update = useUpdateDisplayName();
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? current;

  return (
    <Card className="mb-4">
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          update.mutate(value, { onSuccess: () => setDraft(null) });
        }}
      >
        <TextField
          label={strings.profile.displayName}
          value={value}
          maxLength={40}
          onChange={(event) => setDraft(event.target.value)}
        />
        {update.error && <Notice>{errorMessage(update.error)}</Notice>}
        {update.isSuccess && draft === null && <p role="status">{strings.profile.saved}</p>}
        <Button
          type="submit"
          variant="secondary"
          disabled={update.isPending || value.trim() === '' || value.trim() === current}
        >
          {strings.profile.save}
        </Button>
      </form>
    </Card>
  );
}
