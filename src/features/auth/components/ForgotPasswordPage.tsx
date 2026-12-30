import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { Notice } from '../../../components/ui/Notice';
import { TextField } from '../../../components/ui/TextField';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useRequestPasswordReset } from '../api/authApi';
import { AuthCard } from './AuthCard';

const schema = z.object({ email: z.string().trim().pipe(z.email(strings.auth.emailInvalid)) });

export function ForgotPasswordPage() {
  const request = useRequestPasswordReset();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  return (
    <AuthCard title={strings.auth.forgotTitle}>
      {request.isSuccess ? (
        <p role="status">{strings.auth.linkSent}</p>
      ) : (
        <>
          <p>{strings.auth.forgotBody}</p>
          {request.error && <Notice>{errorMessage(request.error)}</Notice>}
          <form
            noValidate
            className="grid gap-4"
            onSubmit={(event) => void handleSubmit(({ email }) => request.mutate(email))(event)}
          >
            <TextField
              label={strings.auth.email}
              type="email"
              autoComplete="username"
              error={formState.errors.email?.message}
              {...register('email')}
            />
            <Button type="submit" disabled={request.isPending}>
              {strings.auth.sendLink}
            </Button>
          </form>
        </>
      )}
      <Link to="/dang-nhap" className="inline-flex min-h-11 items-center justify-center underline">
        {strings.auth.backToSignIn}
      </Link>
    </AuthCard>
  );
}
