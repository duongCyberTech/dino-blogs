import { apiRequest } from './client';

export interface Topic {
  id: string;
  title: string;
  content: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface TopicNode {
  id: string;
  title: string;
  content: string;
  depth: number;
  created_at?: string;
  updated_at?: string;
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
  const search = new URLSearchParams();
  if (params.page !== undefined) search.set('page', String(params.page));
  if (params.limit !== undefined) search.set('limit', String(params.limit));
  const qs = search.toString();

  return apiRequest<PaginatedResult<Topic>>(`/topics${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    accessToken,
  });
}

export function fetchTopicSubtopicsApi(
  accessToken: string,
  topicId: string,
  maxDepth = 3,
): Promise<TopicNode[]> {
  const search = new URLSearchParams({ max_depth: String(maxDepth) });
  return apiRequest<TopicNode[]>(`/topics/${encodeURIComponent(topicId)}?${search.toString()}`, {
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
