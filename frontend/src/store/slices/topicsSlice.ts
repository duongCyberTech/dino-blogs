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

export interface KnownTopicNode {
  id: string;
  title: string;
  content: string;
  depth: number;
  user_id?: string;
  rootTopicId: string;
  rootOwnerId: string | null;
  parentTopicId: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface TopicsState {
  items: Topic[];
  meta: PaginationMeta | null;
  status: AsyncStatus;
  error: string | null;

  knownNodesById: Record<string, KnownTopicNode>;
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

  knownNodesById: {},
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

        for (const topic of action.payload.data) {
          state.knownNodesById[topic.id] = {
            id: topic.id,
            title: topic.title,
            content: topic.content,
            depth: 0,
            user_id: topic.user_id,
            rootTopicId: topic.root_topic_id ?? topic.id,
            rootOwnerId: topic.root_owner_id ?? topic.user_id,
            parentTopicId: null,
            created_at: topic.created_at,
            updated_at: topic.updated_at,
          };
        }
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

        const rootItem = state.items.find((item) => item.id === topicId);
        const parentMeta = state.knownNodesById[topicId];
        const baseDepth = rootItem ? 0 : parentMeta?.depth ?? 0;
        const resolvedRootTopicId = rootItem
          ? rootItem.root_topic_id ?? rootItem.id
          : parentMeta?.rootTopicId ?? topicId;
        const resolvedRootOwnerId = rootItem
          ? rootItem.root_owner_id ?? rootItem.user_id
          : parentMeta?.rootOwnerId ?? null;

        for (const node of nodes) {
          const existing = state.knownNodesById[node.id];
          const computedDepth = baseDepth + node.depth;
          state.knownNodesById[node.id] = {
            id: node.id,
            title: node.title,
            content: node.content,
            depth:
              rootItem || parentMeta
                ? computedDepth
                : existing?.depth ?? computedDepth,
            user_id: node.user_id ?? existing?.user_id,
            rootTopicId:
              rootItem || parentMeta
                ? resolvedRootTopicId
                : existing?.rootTopicId ?? resolvedRootTopicId,
            rootOwnerId:
              node.root_owner_id ??
              node.user_id ??
              resolvedRootOwnerId ??
              existing?.rootOwnerId ??
              null,
            parentTopicId:
              node.depth === 1 ? topicId : existing?.parentTopicId ?? null,
            created_at: node.created_at ?? existing?.created_at,
            updated_at: node.updated_at ?? existing?.updated_at,
          };
        }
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

        if (!parentTopicId) {
          // Only root topics belong in the paginated root topics list
          if (!state.items.some((item) => item.id === topic.id)) {
            state.items = [topic, ...state.items];
          }
          if (state.meta) {
            state.meta.total += 1;
          }

          state.knownNodesById[topic.id] = {
            id: topic.id,
            title: topic.title,
            content: topic.content,
            depth: 0,
            user_id: topic.user_id,
            rootTopicId: topic.root_topic_id ?? topic.id,
            rootOwnerId: topic.root_owner_id ?? topic.user_id,
            parentTopicId: null,
            created_at: topic.created_at,
            updated_at: topic.updated_at,
          };
          return;
        }

        const parentMeta = state.knownNodesById[parentTopicId];
        const createdDepth = (parentMeta?.depth ?? 0) + 1;
        const rootTopicId = parentMeta?.rootTopicId ?? parentTopicId;
        const rootOwnerId =
          parentMeta?.rootOwnerId ?? topic.root_owner_id ?? topic.user_id;

        state.knownNodesById[topic.id] = {
          id: topic.id,
          title: topic.title,
          content: topic.content,
          depth: createdDepth,
          user_id: topic.user_id,
          rootTopicId,
          rootOwnerId,
          parentTopicId,
          created_at: topic.created_at,
          updated_at: topic.updated_at,
        };

        // Optimistically append to direct parent's loaded subtopics
        if (
          state.subtopicsByTopicId[parentTopicId] &&
          !state.subtopicsByTopicId[parentTopicId].some((node) => node.id === topic.id)
        ) {
          state.subtopicsByTopicId[parentTopicId].push({
            id: topic.id,
            title: topic.title,
            content: topic.content,
            depth: 1,
            created_at: topic.created_at,
            updated_at: topic.updated_at,
          });
        }

        // Also optimistically append to the root topic's loaded subtopics when nesting deeper
        if (
          rootTopicId !== parentTopicId &&
          state.subtopicsByTopicId[rootTopicId] &&
          !state.subtopicsByTopicId[rootTopicId].some((node) => node.id === topic.id)
        ) {
          state.subtopicsByTopicId[rootTopicId].push({
            id: topic.id,
            title: topic.title,
            content: topic.content,
            depth: createdDepth,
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
