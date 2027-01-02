import { Button } from '../../../components/ui/Button';
import { Sheet } from '../../../components/ui/Modal';
import { addDays, today } from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { DishFormSheet } from '../../dishes';
import { MenuEditor } from '../../menus';
import { useCreateProposal } from '../api/proposalsApi';
import type { ProposalContent } from '../content';

const text = strings.proposals;

interface ProposalComposerProps {
  type: 'dish' | 'menu';
  /** Điền sẵn từ một bản có trước. */
  initial?: ProposalContent | undefined;
  /** Gọi ngay khi đề xuất món đã gửi xong. */
  onSent?: () => void;
  onClose: () => void;
}

/** F3: soạn đề xuất món hoặc thực đơn bằng đúng form của F1 và F2. */
export function ProposalComposer({ type, initial, onSent, onClose }: ProposalComposerProps) {
  const create = useCreateProposal();

  if (type === 'menu') {
    const nextDays = Array.from({ length: 14 }, (_, index) => addDays(today(), index));
    return (
      <MenuEditor
        proposeOnly
        start={
          initial?.type === 'menu'
            ? { kind: 'drafts', drafts: initial.menus.map((menu) => ({ ...menu, warnings: [] })) }
            : { kind: 'plan', week: nextDays, dates: [] }
        }
        onPropose={async (menus) => {
          await create.mutateAsync({ type: 'menu', payload: { menus } });
        }}
        onClose={onClose}
      />
    );
  }

  if (create.isSuccess) {
    return (
      <Sheet title={text.sentTitle} onClose={onClose}>
        <p role="status">{text.sentBody}</p>
        <Button onClick={onClose}>{strings.common.close}</Button>
      </Sheet>
    );
  }
  return (
    <DishFormSheet
      title={text.proposeDish}
      submitLabel={text.send}
      initial={initial?.type === 'dish' ? initial.dish : undefined}
      pending={create.isPending}
      error={create.error}
      onSubmit={(payload) => create.mutate({ type: 'dish', payload }, { onSuccess: onSent })}
      onClose={onClose}
    />
  );
}
