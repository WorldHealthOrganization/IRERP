import {
  IListReponse,
  IResponse,
  IResponseError,
} from '@/interface/api.interface';
import {
  IConversation,
  IMessage,
  IProtocolMailbox,
  IUnreadSummary,
} from '@/interface/conversation.interface';
import cax from '@libs/cax';
import queryClient from '@libs/queryClient';
import { queryOptions, useMutation, useQuery } from '@tanstack/react-query';

export const CONVERSATIONS_URL = '/conversations/';
/** Threads, messages and unread counts refresh while a page is open */
export const CONVERSATION_POLL_MS = 20_000;
const KEY = 'conversations';

async function get<T>(url: string): Promise<T> {
  return cax()
    .get(url)
    .then((res) => res.data?.data as T)
    .catch((err) => {
      throw err.response?.data;
    });
}

async function post<T>(url: string, data?: unknown): Promise<T> {
  return cax()
    .post(url, data)
    .then((res) => res.data?.data as T)
    .catch((err) => {
      throw err.response?.data;
    });
}

export function invalidateConversations() {
  return queryClient.invalidateQueries({ queryKey: [KEY] });
}

/** Threads the user can read, newest activity first */
export const conversationListOptions = (params: Record<string, string> = {}) =>
  queryOptions({
    queryKey: [KEY, 'list', params],
    queryFn: () =>
      get<IListReponse<IConversation>['data']>(
        `${CONVERSATIONS_URL}?${new URLSearchParams({ limit: '100', ...params })}`,
      ),
    refetchInterval: CONVERSATION_POLL_MS,
  });

export function useConversationList(
  params: Record<string, string> = {},
  enabled = true,
) {
  return useQuery({ ...conversationListOptions(params), enabled });
}

export function useConversation(id?: ID | null) {
  return useQuery({
    queryKey: [KEY, 'detail', id],
    queryFn: () => get<IConversation>(`${CONVERSATIONS_URL}${id}/`),
    enabled: !!id,
    refetchInterval: CONVERSATION_POLL_MS,
  });
}

export function useMessages(id?: ID | null) {
  return useQuery({
    queryKey: [KEY, 'messages', id],
    queryFn: () =>
      get<IListReponse<IMessage>['data']>(
        `${CONVERSATIONS_URL}${id}/messages/?limit=500`,
      ),
    enabled: !!id,
    refetchInterval: CONVERSATION_POLL_MS,
  });
}

export function useProtocolMailbox(protocolId?: ID | null) {
  return useQuery({
    queryKey: [KEY, 'mailbox', protocolId],
    queryFn: () =>
      get<IProtocolMailbox>(
        `${CONVERSATIONS_URL}protocol-mailbox/?protocol=${protocolId}`,
      ),
    enabled: !!protocolId,
    retry: false,
  });
}

export function useUnreadSummary(enabled = true) {
  return useQuery({
    queryKey: [KEY, 'unread-summary'],
    queryFn: () => get<IUnreadSummary>(`${CONVERSATIONS_URL}unread-summary/`),
    enabled,
    refetchInterval: 30_000,
  });
}

/** The protocol fee thread (account users + research team), created on first open */
export function useFeeThread(protocolId?: ID | null, enabled = true) {
  return useQuery({
    queryKey: [KEY, 'fee-thread', protocolId],
    queryFn: () =>
      get<IConversation>(
        `${CONVERSATIONS_URL}fee-thread/?protocol=${protocolId}`,
      ),
    enabled: enabled && !!protocolId,
    retry: false,
  });
}

/** A reviewer's payment thread with an IRC (reviewer omitted = my own) */
export function usePaymentThread(
  ircId?: ID | null,
  reviewerId?: ID | null,
  enabled = true,
) {
  const params = new URLSearchParams({ irc: String(ircId ?? '') });
  if (reviewerId) params.set('reviewer', String(reviewerId));
  return useQuery({
    queryKey: [KEY, 'payment-thread', ircId, reviewerId ?? 'me'],
    queryFn: () =>
      get<IConversation>(`${CONVERSATIONS_URL}payment-thread/?${params}`),
    enabled: enabled && !!ircId,
    retry: false,
  });
}

type TError = IResponse<null> & { error: IResponseError | null };

function useConversationMutation<TV, TR = IConversation>(
  fn: (values: TV) => Promise<TR>,
) {
  return useMutation<TR, TError, TV>({
    mutationFn: fn,
    onSuccess: () => {
      invalidateConversations();
    },
  });
}

export interface IStartThreadValues {
  protocol: ID;
  subject: string;
  body: string;
  recipients: string[];
  attachments: ID[];
}

export const useStartThread = () =>
  useConversationMutation((values: IStartThreadValues) =>
    post<IConversation>(CONVERSATIONS_URL, values),
  );

export const usePostMessage = (id?: ID | null) =>
  useConversationMutation((values: { body: string; attachments: ID[] }) =>
    post<IMessage>(`${CONVERSATIONS_URL}${id}/messages/`, values),
  );

export const useAddParticipants = (id?: ID | null) =>
  useConversationMutation((values: { recipients: string[] }) =>
    post<IConversation>(`${CONVERSATIONS_URL}${id}/participants/`, values),
  );

export const useRemoveParticipant = (id?: ID | null) =>
  useConversationMutation((participantId: ID) =>
    cax()
      .delete(`${CONVERSATIONS_URL}${id}/participants/${participantId}/`)
      .then((res) => res.data?.data as IConversation)
      .catch((err) => {
        throw err.response?.data;
      }),
  );

export const useRequestBankDetails = () =>
  useConversationMutation((values: { irc: ID; reviewer: ID }) =>
    post<IConversation>(`${CONVERSATIONS_URL}request-bank-details/`, values),
  );

export const useRequestReceipt = () =>
  useConversationMutation((values: { payout: ID }) =>
    post<IConversation>(`${CONVERSATIONS_URL}request-receipt/`, values),
  );

export const useRespondReceipt = () =>
  useConversationMutation(
    (values: { payout: ID; confirmed: boolean; note?: string }) =>
      post<{ payout: ID; receipt_status: string }>(
        `${CONVERSATIONS_URL}respond-receipt/`,
        values,
      ),
  );

/** Mark a thread read (no list refetch storm: only unread counts refresh) */
export function markConversationRead(id: ID) {
  return cax()
    .post(`${CONVERSATIONS_URL}${id}/read/`)
    .then(() =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [KEY, 'unread-summary'] }),
        queryClient.invalidateQueries({ queryKey: [KEY, 'list'] }),
      ]),
    )
    .catch(() => undefined);
}

export const attachmentUrl = (conversationId: ID, attachmentId: ID) =>
  `${CONVERSATIONS_URL}${conversationId}/attachments/${attachmentId}/`;
