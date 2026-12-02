import { AppError } from '@/lib/errors';

/**
 * TEMPORARY (DS-06): sample chat standing in for conversations, messages,
 * message_reports and user_blocks until the BE chat tasks land. Only
 * lib/queries/chat.ts calls this. State is in memory and resets on reload.
 */

export type ConversationKind = 'group_channel' | 'announcements' | 'direct';
export type ChatMember = { id: string; name: string; detail: string };
export type Conversation = {
  id: string;
  kind: ConversationKind;
  title: string;
  /** For direct conversations: the other person. */
  memberId: string | null;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
};
export type Message = {
  id: string;
  conversationId: string;
  authorId: string;
  authorName: string;
  body: string;
  sentAt: string;
};

export const ME_ID = 'me';
const ME_NAME = 'Jenaba Sow';

const DELAY_MS = 350;
const wait = () => new Promise((r) => setTimeout(r, DELAY_MS));

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

const members: ChatMember[] = [
  { id: 'jordan', name: 'Chelsea Lee', detail: 'Lead · Group B · Gate crew' },
  { id: 'ari', name: 'Ari Patel', detail: 'Volunteer · Group B · Gate crew' },
  { id: 'priya', name: 'Jingwen Sun', detail: 'Volunteer · Wayfinding' },
  { id: 'sam', name: 'Sandra Pan', detail: 'Manager · Rose Bowl' },
];
const memberName = (id: string) => (id === ME_ID ? ME_NAME : (members.find((m) => m.id === id)?.name ?? ''));

type Seed = { authorId: string; body: string; minutesAgo: number };
const seeds: Record<string, { kind: ConversationKind; title: string; memberId: string | null; unread: number; messages: Seed[] }> = {
  'group-b': {
    kind: 'group_channel',
    title: 'Group B · Gate crew',
    memberId: null,
    unread: 3,
    messages: [
      { authorId: 'jordan', body: 'Welcome team! See you at the north entrance.', minutesAgo: 95 },
      { authorId: ME_ID, body: 'I’ll be there a few minutes early.', minutesAgo: 90 },
      { authorId: 'ari', body: 'Remember to bring your volunteer badge.', minutesAgo: 20 },
      { authorId: 'jordan', body: 'Gates open 30 min early today. Please check in by 8:30.', minutesAgo: 2 },
    ],
  },
  announcements: {
    kind: 'announcements',
    title: 'Announcements',
    memberId: null,
    unread: 1,
    messages: [
      { authorId: 'sam', body: 'Water and supplies are available at the volunteer tent.', minutesAgo: 60 * 26 },
      { authorId: 'sam', body: 'Doors open at 8:00 AM. Please check in before heading to your post.', minutesAgo: 10 },
    ],
  },
  'dm-jordan': {
    kind: 'direct',
    title: 'Chelsea Lee',
    memberId: 'jordan',
    unread: 1,
    messages: [
      { authorId: ME_ID, body: 'Do you need help with the extra signs?', minutesAgo: 30 },
      { authorId: 'jordan', body: 'Yes please! Can you meet me by the information table?', minutesAgo: 5 },
    ],
  },
  'dm-priya': {
    kind: 'direct',
    title: 'Jingwen Sun',
    memberId: 'priya',
    unread: 0,
    messages: [
      { authorId: 'priya', body: 'Thanks for covering the welcome table yesterday!', minutesAgo: 60 * 22 },
      { authorId: ME_ID, body: 'Of course! Happy to help.', minutesAgo: 60 * 21 },
    ],
  },
};

const messages: Message[] = Object.entries(seeds).flatMap(([conversationId, c]) =>
  c.messages.map((m, i) => ({
    id: `${conversationId}-${i}`,
    conversationId,
    authorId: m.authorId,
    authorName: memberName(m.authorId),
    body: m.body,
    sentAt: minutesAgo(m.minutesAgo),
  })),
);
const conversations = new Map(
  Object.entries(seeds).map(([id, c]) => [id, { id, kind: c.kind, title: c.title, memberId: c.memberId, unread: c.unread }]),
);
const reported = new Set<string>();
const blocked = new Set<string>();
const sentRequests = new Set<string>();

function toConversation(id: string): Conversation | null {
  const c = conversations.get(id);
  if (!c) return null;
  const last = messages.filter((m) => m.conversationId === id).at(-1);
  return {
    id,
    kind: c.kind,
    title: c.title,
    memberId: c.memberId,
    lastMessage: last ? last.body : '',
    lastMessageAt: last ? last.sentAt : new Date(0).toISOString(),
    unreadCount: c.unread,
  };
}

/** Creating a group creates its channel (AGENTS.md). Called by lib/mock/manage.ts. */
export function addGroupChannel(id: string, title: string): void {
  if (!conversations.has(id)) conversations.set(id, { id, kind: 'group_channel', title, memberId: null, unread: 0 });
}

export const chatApi = {
  async getConversations(): Promise<Conversation[]> {
    await wait();
    return [...conversations.keys()].map(toConversation).filter((c): c is Conversation => c !== null);
  },
  async getConversation(id: string): Promise<Conversation | null> {
    await wait();
    return toConversation(id);
  },
  async getMessages(conversationId: string): Promise<Message[]> {
    await wait();
    const c = conversations.get(conversationId);
    if (c) c.unread = 0;
    return messages.filter((m) => m.conversationId === conversationId);
  },
  /** Only managers post in announcements; blocked people can't be DMed (AGENTS.md). */
  async sendMessage(conversationId: string, body: string, requestId: string, isManager: boolean): Promise<void> {
    await wait();
    if (sentRequests.has(requestId)) return;
    const c = conversations.get(conversationId);
    if (!c) throw new AppError('UNKNOWN');
    if (c.kind === 'announcements' && !isManager) throw new AppError('CHAT_READ_ONLY');
    if (c.memberId && blocked.has(c.memberId)) throw new AppError('CHAT_BLOCKED');
    sentRequests.add(requestId);
    messages.push({
      id: requestId,
      conversationId,
      authorId: ME_ID,
      authorName: ME_NAME,
      body,
      sentAt: new Date().toISOString(),
    });
  },
  async getEventMembers(): Promise<ChatMember[]> {
    await wait();
    return members;
  },
  /** Opens the existing DM with this person, or creates one. */
  async startDirect(memberId: string): Promise<string> {
    await wait();
    const existing = [...conversations.values()].find((c) => c.kind === 'direct' && c.memberId === memberId);
    if (existing) return existing.id;
    const id = `dm-${memberId}`;
    conversations.set(id, { id, kind: 'direct', title: memberName(memberId), memberId, unread: 0 });
    return id;
  },
  async getModeration(): Promise<{ reportedMessageIds: string[]; blockedMemberIds: string[] }> {
    await wait();
    return { reportedMessageIds: [...reported], blockedMemberIds: [...blocked] };
  },
  async reportMessage(messageId: string): Promise<void> {
    await wait();
    reported.add(messageId);
  },
  async blockMember(memberId: string): Promise<void> {
    await wait();
    blocked.add(memberId);
  },
};
