import { EmptyState } from '../components/ui/states';
import { strings } from '../lib/strings';

/** Màn chưa làm tới. Thay dần bằng màn thật ở các giai đoạn sau. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <h1 className="mb-3 text-3xl">{title}</h1>
      <EmptyState title={strings.common.comingSoonTitle} body={strings.common.comingSoonBody} />
    </>
  );
}
