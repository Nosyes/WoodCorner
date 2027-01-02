import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Chips } from '../../../components/ui/Chips';
import { DishArt } from '../../../components/ui/DishArt';
import { Icon } from '../../../components/ui/icons';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { dateTime, shortDate } from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { useAuth, useMemberName } from '../../auth';
import { useProposals, type Proposal } from '../api/proposalsApi';
import { PasteFromAi } from './PasteFromAi';
import { ProposalComposer } from './ProposalComposer';
import { StatusTag } from './StatusTag';

const text = strings.proposals;

export function ProposalsPage() {
  const { userId } = useAuth();
  const proposals = useProposals();
  const [tab, setTab] = useState<'received' | 'sent'>('received');
  const [composing, setComposing] = useState<'dish' | 'menu' | 'ai' | null>(null);
  const shown =
    proposals.data?.filter((item) => (item.createdBy === userId) === (tab === 'sent')) ?? [];

  return (
    <div className="grid gap-3">
      <h1 className="text-3xl">{strings.nav.proposals}</h1>
      <div className="flex flex-wrap gap-3">
        <Button className="flex-1" onClick={() => setComposing('dish')}>
          {text.proposeDish}
        </Button>
        <Button className="flex-1" variant="secondary" onClick={() => setComposing('menu')}>
          {text.proposeMenu}
        </Button>
        <Button className="w-full" variant="secondary" onClick={() => setComposing('ai')}>
          {strings.aiImport.title}
        </Button>
      </div>
      <Chips
        label={text.tabs}
        options={[
          { value: 'received', label: text.received },
          { value: 'sent', label: text.sent },
        ]}
        selected={[tab]}
        onToggle={setTab}
      />
      {proposals.isPending ? (
        <LoadingState />
      ) : proposals.isError ? (
        <ErrorState error={proposals.error} onRetry={() => void proposals.refetch()} />
      ) : shown.length === 0 ? (
        <EmptyState
          title={tab === 'received' ? text.emptyReceived : text.emptySent}
          body={text.emptyBody}
        />
      ) : (
        <ul className="grid gap-3">
          {shown.map((proposal) => (
            <li key={proposal.id}>
              <ProposalRow proposal={proposal} />
            </li>
          ))}
        </ul>
      )}
      {composing === 'ai' ? (
        <PasteFromAi onClose={() => setComposing(null)} />
      ) : (
        composing && <ProposalComposer type={composing} onClose={() => setComposing(null)} />
      )}
    </div>
  );
}

function ProposalRow({ proposal }: { proposal: Proposal }) {
  const nameOf = useMemberName();
  const { content } = proposal;
  return (
    <Link
      to={`/de-xuat/${proposal.id}`}
      className="flex items-center gap-3 rounded-card bg-card p-3 shadow-sm"
    >
      {content.type === 'dish' ? (
        <DishArt name={content.dish.name} category={content.dish.category} className="size-14" />
      ) : (
        <span className="grid size-14 shrink-0 place-items-center rounded-card bg-kitchen">
          <Icon name="calendar" className="size-9" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-title text-lg leading-tight font-bold break-words">
          {content.type === 'dish'
            ? content.dish.name
            : `${text.menuTitle} ${[...new Set(content.menus.map((menu) => shortDate(menu.date)))].join(', ')}`}
        </span>
        <span className="text-sm">
          {nameOf(proposal.createdBy)}, {dateTime(proposal.createdAt)}
        </span>
      </span>
      <StatusTag status={proposal.status} />
    </Link>
  );
}
