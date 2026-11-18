import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { usePreviewRole } from '@/lib/devRole';
import { chatApi } from '@/lib/mock/chat';

/** Chat. TODO(BE chat tasks): supabase-js reads + Realtime on messages instead of chatApi. */

const keys = {
  all: ['chat'] as const,
  conversations: ['chat', 'conversations'] as const,
  conversation: (id: string) => ['chat', 'conversation', id] as const,
  messages: (id: string) => ['chat', 'messages', id] as const,
  members: ['chat', 'members'] as const,
  moderation: ['chat', 'moderation'] as const,
};

export function useConversations() {
  return useQuery({
    queryKey: keys.conversations,
    queryFn: () => chatApi.getConversations(),
    select: (list) => [...list].sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt)),
  });
}

export function useConversation(id: string | undefined) {
  return useQuery({
    queryKey: keys.conversation(id ?? ''),
    queryFn: () => chatApi.getConversation(id ?? ''),
    enabled: Boolean(id),
  });
}

export function useMessages(conversationId: string | undefined) {
  const client = useQueryClient();
  return useQuery({
    queryKey: keys.messages(conversationId ?? ''),
    queryFn: async () => {
      const list = await chatApi.getMessages(conversationId ?? '');
      // Opening a thread marks it read, so refresh the inbox's unread counts.
      void client.invalidateQueries({ queryKey: keys.conversations });
      return list;
    },
    enabled: Boolean(conversationId),
  });
}

export function useSendMessage(conversationId: string) {
  const client = useQueryClient();
  const isManager = usePreviewRole() === 'manager';
  return useMutation({
    mutationFn: ({ body, requestId }: { body: string; requestId: string }) =>
      chatApi.sendMessage(conversationId, body, requestId, isManager),
    onSettled: () => client.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useEventMembers() {
  return useQuery({ queryKey: keys.members, queryFn: () => chatApi.getEventMembers() });
}

export function useStartDirect() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => chatApi.startDirect(memberId),
    onSuccess: () => client.invalidateQueries({ queryKey: keys.conversations }),
  });
}

export function useModeration() {
  return useQuery({ queryKey: keys.moderation, queryFn: () => chatApi.getModeration() });
}

export function useReportMessage() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (messageId: string) => chatApi.reportMessage(messageId),
    onSuccess: () => client.invalidateQueries({ queryKey: keys.moderation }),
  });
}

export function useBlockMember() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => chatApi.blockMember(memberId),
    onSuccess: () => client.invalidateQueries({ queryKey: keys.moderation }),
  });
}
