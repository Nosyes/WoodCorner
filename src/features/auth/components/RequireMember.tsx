import { Navigate, Outlet, useLocation } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { strings } from '../../../lib/strings';
import { signOut, useMembers } from '../api/authApi';
import { useAuth } from '../AuthContext';
import { ResetPasswordPage } from './ResetPasswordPage';

/** Chỉ cho 2 người trong nhà vào. Chưa đăng nhập thì nhớ đường dẫn để quay lại. */
export function RequireMember() {
  const { userId, recovering } = useAuth();
  const { pathname, search } = useLocation();

  if (!userId) return <Navigate to="/dang-nhap" replace state={{ from: pathname + search }} />;
  if (recovering) return <ResetPasswordPage />;
  return <MemberGate userId={userId} />;
}

function MemberGate({ userId }: { userId: string }) {
  const members = useMembers();

  if (members.data?.some((member) => member.id === userId)) return <Outlet />;
  return (
    <main className="mx-auto max-w-app p-4">
      {members.isPending ? (
        <LoadingState />
      ) : members.isError ? (
        <ErrorState error={members.error} onRetry={() => void members.refetch()} />
      ) : (
        <EmptyState
          title={strings.auth.notMemberTitle}
          body={strings.errors.NOT_MEMBER}
          action={<Button onClick={() => void signOut()}>{strings.nav.signOut}</Button>}
        />
      )}
    </main>
  );
}
