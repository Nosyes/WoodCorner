import { Tag } from '../../../components/ui/Tag';
import { strings } from '../../../lib/strings';
import type { Proposal } from '../api/proposalsApi';

const TONES = {
  sent: 'gold',
  seen: 'blue',
  approved: 'mint',
  rejected: 'plain',
  cancelled: 'plain',
} as const;

export const StatusTag = ({ status }: { status: Proposal['status'] }) => (
  <Tag tone={TONES[status]}>{strings.proposals.status[status]}</Tag>
);
