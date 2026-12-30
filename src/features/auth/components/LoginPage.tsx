import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { Notice } from '../../../components/ui/Notice';
import { TextField } from '../../../components/ui/TextField';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useSignIn } from '../api/authApi';
import { useAuth } from '../AuthContext';
import { returnPath } from '../returnPath';
import { AuthCard } from './AuthCard';

const schema = z.object({
  email: z.string().trim().pipe(z.email(strings.auth.emailInvalid)),
  password: z.string().min(1, strings.auth.passwordRequired),
});

export function LoginPage() {
  const { userId, linkExpired } = useAuth();
  const location = useLocation();
  const signIn = useSignIn();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  if (userId) return <Navigate to={returnPath(location.state)} replace />;

  return (
    <AuthCard title={strings.appName}>
      <p>{strings.auth.welcome}</p>
      {signIn.error ? (
        <Notice>{errorMessage(signIn.error)}</Notice>
      ) : (
        linkExpired && <Notice>{strings.auth.linkExpired}</Notice>
      )}
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => void handleSubmit((values) => signIn.mutate(values))(event)}
      >
        <TextField
          label={strings.auth.email}
          type="email"
          autoComplete="username"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <TextField
          label={strings.auth.password}
          type="password"
          autoComplete="current-password"
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" disabled={signIn.isPending}>
          {strings.auth.signIn}
        </Button>
      </form>
      <Link
        to="/quen-mat-khau"
        className="inline-flex min-h-11 items-center justify-center underline"
      >
        {strings.auth.forgot}
      </Link>
    </AuthCard>
  );
}
