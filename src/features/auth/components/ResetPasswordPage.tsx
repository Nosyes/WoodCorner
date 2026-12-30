import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { Notice } from '../../../components/ui/Notice';
import { TextField } from '../../../components/ui/TextField';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useUpdatePassword } from '../api/authApi';
import { useAuth } from '../AuthContext';
import { AuthCard } from './AuthCard';

const schema = z.object({ password: z.string().min(8, strings.auth.passwordTooShort) });

export function ResetPasswordPage() {
  const { finishRecovery } = useAuth();
  const update = useUpdatePassword();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: '' },
  });

  return (
    <AuthCard title={strings.auth.resetTitle}>
      {update.error && <Notice>{errorMessage(update.error)}</Notice>}
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) =>
          void handleSubmit(({ password }) =>
            update.mutate(password, { onSuccess: finishRecovery }),
          )(event)
        }
      >
        <TextField
          label={strings.auth.newPassword}
          type="password"
          autoComplete="new-password"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" disabled={update.isPending}>
          {strings.auth.savePassword}
        </Button>
      </form>
    </AuthCard>
  );
}
