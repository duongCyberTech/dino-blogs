import { apiRequest } from './client';

export interface Topic {
  id: string;
  title: string;
  content: string;
  user_id: string;
  root_topic_id?: string | null;
  root_owner_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TopicNode {
  id: string;
  title: string;
  content: string;
  depth: number;
  user_id?: string;
  root_topic_id?: string | null;
  root_owner_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * Multi-level entity rule: only the root owner can create, update, or delete
 * nodes within a topic tree. Uses `root_owner_id` when returned by the API,
 * falling back to `user_id` until backend exposes root ownership metadata.
 */
export function isTopicRootOwner(
  topic: Pick<Topic, 'user_id' | 'root_owner_id'> | null | undefined,
  currentUserId: string | null | undefined,
): boolean {
  if (!topic || !currentUserId) return false;
  const effectiveRootOwnerId = topic.root_owner_id ?? topic.user_id;
  return effectiveRootOwnerId === currentUserId;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface FetchTopicsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateTopicPayload {
  title: string;
  content: string;
  parent_topic_id?: string | null;
}

export function fetchTopicsApi(
  accessToken: string,
  params: FetchTopicsParams = {},
): Promise<PaginatedResult<Topic>> {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set('page', String(params.page));
  if (params.limit !== undefined) query.set('limit', String(params.limit));
  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) query.set('search', trimmedSearch);
  const qs = query.toString();

  return apiRequest<PaginatedResult<Topic>>(`/topics${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    accessToken,
  });
}

export function fetchTopicSubtopicsApi(
  accessToken: string,
  topicId: string,
  maxDepth = 3,
  search?: string,
): Promise<TopicNode[]> {
  const query = new URLSearchParams({ max_depth: String(maxDepth) });
  const trimmedSearch = search?.trim();
  if (trimmedSearch) query.set('search', trimmedSearch);
  return apiRequest<TopicNode[]>(`/topics/${encodeURIComponent(topicId)}?${query.toString()}`, {
    method: 'GET',
    accessToken,
  });
}

export function createTopicApi(
  accessToken: string,
  payload: CreateTopicPayload,
): Promise<Topic> {
  const body: CreateTopicPayload = {
    title: payload.title.trim(),
    content: payload.content.trim(),
  };
  if (payload.parent_topic_id) {
    body.parent_topic_id = payload.parent_topic_id;
  }

  return apiRequest<Topic>('/topics', {
    method: 'POST',
    accessToken,
    body,
  });
}
