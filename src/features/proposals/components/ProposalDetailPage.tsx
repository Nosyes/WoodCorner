import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { DishArt } from '../../../components/ui/DishArt';
import { Dialog, Sheet } from '../../../components/ui/Modal';
import { Notice } from '../../../components/ui/Notice';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { CategoryTag } from '../../../components/ui/Tag';
import { TextField } from '../../../components/ui/TextField';
import { longDate, today } from '../../../lib/dates';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useAuth } from '../../auth';
import { DishBody, useDishes } from '../../dishes';
import { ConflictStep, type MenuConflict, type Resolution } from '../../menus';
import { EntityTimeline, useMarkEntityRead } from '../../notifications';
import {
  useCancelProposal,
  useMarkProposalSeen,
  useProposals,
  useReviewProposal,
  type Proposal,
} from '../api/proposalsApi';
import { hasPassed, type ProposedMenu } from '../content';
import { ProposalComposer } from './ProposalComposer';
import { StatusTag } from './StatusTag';

const text = strings.proposals;

export function ProposalDetailPage() {
  const { id } = useParams();
  const proposals = useProposals();
  const proposal = proposals.data?.find((item) => item.id === id);

  return (
    <div className="grid gap-3">
      <Link to="/de-xuat" className="inline-flex min-h-11 items-center underline">
        {text.backToList}
      </Link>
      {proposal ? (
        <ProposalDetail key={proposal.id} proposal={proposal} />
      ) : proposals.isPending ? (
        <LoadingState />
      ) : proposals.isError ? (
        <ErrorState error={proposals.error} onRetry={() => void proposals.refetch()} />
      ) : (
        <EmptyState title={text.missing} />
      )}
    </div>
  );
}

function ProposalDetail({ proposal }: { proposal: Proposal }) {
  const { userId } = useAuth();
  const { content, status } = proposal;
  const isReviewer = proposal.reviewerId === userId;
  const open = status === 'sent' || status === 'seen';

  const { mutate: markSeen } = useMarkProposalSeen();
  const unseen = isReviewer && status === 'sent';
  useEffect(() => {
    if (unseen) markSeen(proposal.id);
  }, [unseen, proposal.id, markSeen]);
  useMarkEntityRead(proposal.id);

  return (
    <>
      <Card className="flex items-center gap-4">
        {content.type === 'dish' && (
          <DishArt name={content.dish.name} category={content.dish.category} className="size-24" />
        )}
        <div className="grid min-w-0 justify-items-start gap-1">
          <h1 className="text-3xl leading-tight break-words">
            {content.type === 'dish' ? content.dish.name : text.menuTitle}
          </h1>
          <div className="flex flex-wrap gap-2">
            {content.type === 'dish' && <CategoryTag category={content.dish.category} />}
            <StatusTag status={status} />
          </div>
          {proposal.rejectReason && <p>{text.reasonShown(proposal.rejectReason)}</p>}
        </div>
      </Card>
      {content.type === 'dish' ? (
        <DishBody dish={content.dish} />
      ) : (
        <ProposedMenus menus={content.menus} />
      )}
      {open && isReviewer && <ReviewActions proposal={proposal} />}
      {!isReviewer && <SenderActions proposal={proposal} open={open} />}
      <EntityTimeline entityId={proposal.id} />
    </>
  );
}

function ProposedMenus({ menus }: { menus: ProposedMenu[] }) {
  const dishes = useDishes();
  return (
    <Card>
      <ul>
        {menus.map((menu, index) => (
          <li key={index} className="border-b border-kitchen py-2 last:border-0">
            <p className="font-bold">
              {longDate(menu.date)}, {strings.slots[menu.slot].toLowerCase()}
            </p>
            <ul>
              {menu.dishIds.map((id) => {
                const dish = dishes.data?.find((item) => item.id === id);
                return (
                  <li key={id} className="flex min-h-11 items-center gap-2">
                    {dish && (
                      <DishArt name={dish.name} category={dish.category} className="size-9" />
                    )}
                    <span className="min-w-0 break-words">
                      {dish?.name}
                      {dish && !dish.active && ` (${text.removedDish})`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ReviewActions({ proposal }: { proposal: Proposal }) {
  const review = useReviewProposal();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [conflicts, setConflicts] = useState<MenuConflict[] | null>(null);
  const [resolutions, setResolutions] = useState<Resolution[]>([]);
  const passed = hasPassed(proposal.content, today());

  const approve = (decided: Resolution[]) =>
    review.mutate(
      { id: proposal.id, decision: 'approve', resolutions: decided },
      {
        onSuccess: (result) => {
          setResolutions(decided);
          setConflicts(result.status === 'conflict' ? result.conflicts : null);
        },
      },
    );
  const error = review.error && <Notice>{errorMessage(review.error)}</Notice>;

  return (
    <>
      {passed && <p>{text.datePassed}</p>}
      {error}
      <div className="flex gap-3">
        {!passed && (
          <Button className="flex-1" disabled={review.isPending} onClick={() => approve([])}>
            {text.approve}
          </Button>
        )}
        <Button
          variant="secondary"
          className="flex-1"
          disabled={review.isPending}
          onClick={() => setRejecting(true)}
        >
          {text.reject}
        </Button>
      </div>
      {rejecting && (
        <Dialog title={text.rejectTitle} onClose={() => setRejecting(false)}>
          <TextField
            label={text.reason}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          {error}
          <Button
            disabled={review.isPending}
            onClick={() => review.mutate({ id: proposal.id, decision: 'reject', reason })}
          >
            {text.reject}
          </Button>
        </Dialog>
      )}
      {conflicts && proposal.content.type === 'menu' && (
        <Sheet title={strings.menus.conflictTitle} onClose={() => setConflicts(null)}>
          <ConflictStep
            key={conflicts.map((item) => `${item.meal_date}${item.slot}`).join()}
            conflicts={conflicts}
            drafts={proposal.content.menus}
            pending={review.isPending}
            doneLabel={text.approve}
            onBack={() => setConflicts(null)}
            onDone={(choices) => approve([...resolutions, ...choices])}
          />
          {error}
        </Sheet>
      )}
    </>
  );
}

function SenderActions({ proposal, open }: { proposal: Proposal; open: boolean }) {
  const cancel = useCancelProposal();
  const [composing, setComposing] = useState(false);
  if (proposal.status === 'approved') return null;
  return (
    <>
      {cancel.error && <Notice>{errorMessage(cancel.error)}</Notice>}
      {open ? (
        <Button
          variant="secondary"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate(proposal.id)}
        >
          {text.cancel}
        </Button>
      ) : (
        <Button onClick={() => setComposing(true)}>{text.resend}</Button>
      )}
      {composing && (
        <ProposalComposer
          type={proposal.content.type}
          initial={proposal.content}
          onClose={() => setComposing(false)}
        />
      )}
    </>
  );
}
