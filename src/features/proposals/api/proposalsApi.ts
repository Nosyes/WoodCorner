import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { supabase } from '../../../lib/supabase';
import type { DishInput } from '../../dishes';
import { menuConflictSchema, type MenuInput, type Resolution } from '../../menus';
import { useDeliverMail } from '../../notifications';
import { parseContent, type ProposalContent } from '../content';

export interface Proposal {
  id: string;
  content: ProposalContent;
  status: 'sent' | 'seen' | 'approved' | 'rejected' | 'cancelled';
  createdBy: string;
  reviewerId: string;
  rejectReason: string | null;
  createdAt: string;
}

const statusSchema = z.enum(['sent', 'seen', 'approved', 'rejected', 'cancelled']);

/** Mọi đề xuất của hai người, mới nhất trước. */
export function useProposals() {
  return useQuery({
    queryKey: ['proposals'],
    queryFn: async (): Promise<Proposal[]> => {
      const { data, error } = await supabase
        .from('proposals')
        .select('id, type, payload, status, created_by, reviewer_id, reject_reason, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map((row) => ({
        id: row.id,
        content: parseContent(row.type, row.payload),
        status: statusSchema.parse(row.status),
        createdBy: row.created_by,
        reviewerId: row.reviewer_id,
        rejectReason: row.reject_reason,
        createdAt: row.created_at,
      }));
    },
  });
}

type NewProposal =
  { type: 'dish'; payload: DishInput } | { type: 'menu'; payload: { menus: MenuInput[] } };

const createResult = z.object({ proposal_id: z.string(), event_id: z.string() });

export function useCreateProposal() {
  const queryClient = useQueryClient();
  const deliver = useDeliverMail();
  return useMutation({
    mutationFn: async ({ type, payload }: NewProposal) => {
      const { data, error } = await supabase.rpc('create_proposal', {
        p_type: type,
        p_payload: payload,
      });
      if (error) throw error;
      return createResult.parse(data);
    },
    onSuccess: async ({ event_id }) => {
      deliver(event_id);
      await queryClient.invalidateQueries();
    },
  });
}

export function useMarkProposalSeen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('mark_proposal_seen', { p_id: id });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

const reviewResult = z.discriminatedUnion('status', [
  z.object({ status: z.enum(['approved', 'rejected']), event_id: z.string() }),
  z.object({ status: z.literal('conflict'), conflicts: z.array(menuConflictSchema) }),
]);

interface ReviewInput {
  id: string;
  decision: 'approve' | 'reject';
  reason?: string;
  resolutions?: Resolution[];
}

export function useReviewProposal() {
  const queryClient = useQueryClient();
  const deliver = useDeliverMail();
  return useMutation({
    mutationFn: async ({ id, decision, reason = '', resolutions = [] }: ReviewInput) => {
      const { data, error } = await supabase.rpc('review_proposal', {
        p_id: id,
        p_decision: decision,
        p_reason: reason,
        p_resolutions: resolutions.map((item) => ({ ...item })),
      });
      if (error) throw error;
      return reviewResult.parse(data);
    },
    onSuccess: (result) => {
      if (result.status !== 'conflict') deliver(result.event_id);
    },
    // Lỗi PROPOSAL_CLOSED hay DISH_INACTIVE cũng cần tải lại trạng thái mới.
    onSettled: () => queryClient.invalidateQueries(),
  });
}

export function useCancelProposal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc('cancel_proposal', { p_id: id });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries(),
  });
}
