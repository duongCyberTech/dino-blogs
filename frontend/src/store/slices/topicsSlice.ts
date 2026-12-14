import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { ApiError } from '../../api/client';
import {
  createTopicApi,
  fetchTopicsApi,
  fetchTopicSubtopicsApi,
  type CreateTopicPayload,
  type FetchTopicsParams,
  type PaginatedResult,
  type PaginationMeta,
  type Topic,
  type TopicNode,
} from '../../api/topics.api';
import type { RootState } from '../index';

export type TopicScope = 'all' | 'mine';
export type TopicViewMode = 'grid' | 'tree';
export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface TopicsState {
  items: Topic[];
  meta: PaginationMeta | null;
  status: AsyncStatus;
  error: string | null;

  subtopicsByTopicId: Record<string, TopicNode[]>;
  subtopicsStatusByTopicId: Record<string, AsyncStatus>;
  subtopicsErrorByTopicId: Record<string, string | null>;

  createStatus: AsyncStatus;
  createError: string | null;
  createFieldErrors: string[];

  scope: TopicScope;
  viewMode: TopicViewMode;
  searchQuery: string;
}

const initialState: TopicsState = {
  items: [],
  meta: null,
  status: 'idle',
  error: null,

  subtopicsByTopicId: {},
  subtopicsStatusByTopicId: {},
  subtopicsErrorByTopicId: {},

  createStatus: 'idle',
  createError: null,
  createFieldErrors: [],

  scope: 'all',
  viewMode: 'grid',
  searchQuery: '',
};

interface RejectPayload {
  message: string;
  details?: string[];
  status?: number;
}

export const fetchTopicsThunk = createAsyncThunk<
  PaginatedResult<Topic>,
  FetchTopicsParams | undefined,
  { state: RootState; rejectValue: RejectPayload }
>('topics/fetchTopics', async (params, { getState, rejectWithValue }) => {
  const token = getState().auth.accessToken;
  if (!token) {
    return rejectWithValue({ message: 'Please sign in to view topics.', status: 401 });
  }

  try {
    return await fetchTopicsApi(token, params ?? { page: 1, limit: 12 });
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({
        message: err.message,
        details: err.details,
        status: err.status,
      });
    }
    return rejectWithValue({ message: 'Failed to load topics.' });
  }
});

export const fetchTopicSubtopicsThunk = createAsyncThunk<
  { topicId: string; nodes: TopicNode[] },
  { topicId: string; maxDepth?: number; search?: string },
  { state: RootState; rejectValue: RejectPayload }
>(
  'topics/fetchSubtopics',
  async ({ topicId, maxDepth = 3, search }, { getState, rejectWithValue }) => {
    const token = getState().auth.accessToken;
    if (!token) {
      return rejectWithValue({ message: 'Please sign in to inspect subtopics.', status: 401 });
    }

    try {
      const nodes = await fetchTopicSubtopicsApi(token, topicId, maxDepth, search);
      return { topicId, nodes };
    } catch (err) {
      if (err instanceof ApiError) {
        return rejectWithValue({
          message: err.message,
          details: err.details,
          status: err.status,
        });
      }
      return rejectWithValue({ message: 'Failed to load subtopics.' });
    }
  },
);

export const createTopicThunk = createAsyncThunk<
  { topic: Topic; parentTopicId: string | null },
  CreateTopicPayload,
  { state: RootState; rejectValue: RejectPayload }
>('topics/createTopic', async (payload, { getState, rejectWithValue }) => {
  const token = getState().auth.accessToken;
  if (!token) {
    return rejectWithValue({ message: 'Please sign in to create a topic.', status: 401 });
  }

  try {
    const topic = await createTopicApi(token, payload);
    return { topic, parentTopicId: payload.parent_topic_id ?? null };
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({
        message: err.message,
        details: err.details,
        status: err.status,
      });
    }
    return rejectWithValue({ message: 'Failed to create topic.' });
  }
});

const topicsSlice = createSlice({
  name: 'topics',
  initialState,
  reducers: {
    setTopicScope(state, action: PayloadAction<TopicScope>) {
      state.scope = action.payload;
    },
    setTopicViewMode(state, action: PayloadAction<TopicViewMode>) {
      state.viewMode = action.payload;
    },
    setTopicSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    clearCreateTopicError(state) {
      state.createError = null;
      state.createFieldErrors = [];
      if (state.createStatus === 'failed') {
        state.createStatus = 'idle';
      }
    },
    resetTopicsState() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Topics
      .addCase(fetchTopicsThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTopicsThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.data;
        state.meta = action.payload.meta;
        state.error = null;
      })
      .addCase(fetchTopicsThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message ?? 'Failed to load topics.';
      })

      // Fetch Subtopics
      .addCase(fetchTopicSubtopicsThunk.pending, (state, action) => {
        const { topicId } = action.meta.arg;
        state.subtopicsStatusByTopicId[topicId] = 'loading';
        state.subtopicsErrorByTopicId[topicId] = null;
      })
      .addCase(fetchTopicSubtopicsThunk.fulfilled, (state, action) => {
        const { topicId, nodes } = action.payload;
        state.subtopicsStatusByTopicId[topicId] = 'succeeded';
        state.subtopicsByTopicId[topicId] = nodes;
        state.subtopicsErrorByTopicId[topicId] = null;
      })
      .addCase(fetchTopicSubtopicsThunk.rejected, (state, action) => {
        const { topicId } = action.meta.arg;
        state.subtopicsStatusByTopicId[topicId] = 'failed';
        state.subtopicsErrorByTopicId[topicId] =
          action.payload?.message ?? 'Failed to load subtopics.';
      })

      // Create Topic
      .addCase(createTopicThunk.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
        state.createFieldErrors = [];
      })
      .addCase(createTopicThunk.fulfilled, (state, action) => {
        const { topic, parentTopicId } = action.payload;
        state.createStatus = 'succeeded';
        state.createError = null;
        state.createFieldErrors = [];

        // Prepend created topic if not already present
        if (!state.items.some((item) => item.id === topic.id)) {
          state.items = [topic, ...state.items];
        }
        if (state.meta) {
          state.meta.total += 1;
        }

        // If created under a parent that already has loaded subtopics, append it optimistically
        if (parentTopicId && state.subtopicsByTopicId[parentTopicId]) {
          state.subtopicsByTopicId[parentTopicId].push({
            id: topic.id,
            title: topic.title,
            content: topic.content,
            depth: 1,
            created_at: topic.created_at,
            updated_at: topic.updated_at,
          });
        }
      })
      .addCase(createTopicThunk.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload?.message ?? 'Failed to create topic.';
        state.createFieldErrors = action.payload?.details ?? [];
      });
  },
});

export const {
  setTopicScope,
  setTopicViewMode,
  setTopicSearchQuery,
  clearCreateTopicError,
  resetTopicsState,
} = topicsSlice.actions;

export default topicsSlice.reducer;
