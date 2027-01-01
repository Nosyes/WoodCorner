import { CalendarPage } from '../features/menus';
import { useCreateProposal } from '../features/proposals';

/** Nối Lịch với Đề xuất ở đây để hai chức năng không import vòng (CD-03). */
export function CalendarRoute() {
  const create = useCreateProposal();
  return (
    <CalendarPage
      onPropose={async (menus) => {
        await create.mutateAsync({ type: 'menu', payload: { menus } });
      }}
    />
  );
}
