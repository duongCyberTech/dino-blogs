import { apiRequest } from './client';
import type { PaginatedResult } from './topics.api';

export type BlogStatus = 'published' | 'draft';

export interface Blog {
  id: string;
  title: string;
  content: string;
  author_id: string;
  topic_id: string | null;
  status: BlogStatus;
  created_at: string | null;
  updated_at: string | null;
}

export interface FetchBlogsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateBlogPayload {
  title: string;
  content: string;
  topic_id: string;
  status?: BlogStatus;
}

export interface UpdateBlogPayload {
  title?: string;
  content?: string;
  topic_id?: string | null;
  status?: BlogStatus;
}

export function fetchBlogsApi(params: FetchBlogsParams = {}): Promise<PaginatedResult<Blog>> {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set('page', String(params.page));
  if (params.limit !== undefined) query.set('limit', String(params.limit));
  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) query.set('search', trimmedSearch);
  const qs = query.toString();

  return apiRequest<PaginatedResult<Blog>>(`/blogs${qs ? `?${qs}` : ''}`, {
    method: 'GET',
  });
}

export async function fetchBlogByIdApi(id: string): Promise<Blog | null> {
  const result = await apiRequest<Blog | null>(`/blogs/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
  return result && typeof result === 'object' && 'id' in result ? result : null;
}

export function createBlogApi(accessToken: string, payload: CreateBlogPayload): Promise<Blog> {
  return apiRequest<Blog>('/blogs', {
    method: 'POST',
    accessToken,
    body: {
      title: payload.title.trim(),
      content: payload.content.trim(),
      topic_id: payload.topic_id,
      status: payload.status ?? 'published',
    },
  });
}
