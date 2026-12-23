import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  createBlogApi,
  createBlogPipelineApi,
  fetchBlogByIdApi,
  fetchBlogsApi,
  type Blog,
  type CreateBlogPayload,
  type CreateBlogPipelinePayload,
  type FetchBlogsParams,
  type UpdateBlogPayload,
} from '../../api/blogs.api';
import { ApiError } from '../../api/client';
import type { PaginatedResult, PaginationMeta } from '../../api/topics.api';
import type { RootState } from '../index';

export type BlogScope = 'all' | 'mine' | 'drafts' | 'bookmarked';
export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

const BOOKMARKS_STORAGE_KEY = 'dino-blogs-mock-bookmarks';

function loadInitialBookmarks(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function persistBookmarks(ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export interface BlogsState {
  items: Blog[];
  meta: PaginationMeta | null;
  status: AsyncStatus;
  error: string | null;

  selectedBlog: Blog | null;
  detailStatus: AsyncStatus;
  detailError: string | null;

  createStatus: AsyncStatus;
  createError: string | null;
  createFieldErrors: string[];

  scope: BlogScope;
  searchQuery: string;
  selectedTopicId: string;

  /** Mocked client-side state for missing backend endpoints */
  bookmarkedIds: string[];
  localDrafts: Blog[];
  mockOverridesById: Record<string, Partial<Blog>>;
  mockDeletedIds: string[];
}

const initialState: BlogsState = {
  items: [],
  meta: null,
  status: 'idle',
  error: null,

  selectedBlog: null,
  detailStatus: 'idle',
  detailError: null,

  createStatus: 'idle',
  createError: null,
  createFieldErrors: [],

  scope: 'all',
  searchQuery: '',
  selectedTopicId: 'ALL',

  bookmarkedIds: loadInitialBookmarks(),
  localDrafts: [],
  mockOverridesById: {},
  mockDeletedIds: [],
};

interface RejectPayload {
  message: string;
  details?: string[];
  status?: number;
}

export const fetchBlogsThunk = createAsyncThunk<
  PaginatedResult<Blog>,
  FetchBlogsParams | undefined,
  { rejectValue: RejectPayload }
>('blogs/fetchBlogs', async (params, { rejectWithValue }) => {
  try {
    return await fetchBlogsApi(params ?? { page: 1, limit: 12 });
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({
        message: err.message,
        details: err.details,
        status: err.status,
      });
    }
    return rejectWithValue({ message: 'Failed to load blogs.' });
  }
});

export const fetchBlogByIdThunk = createAsyncThunk<
  Blog,
  string,
  { state: RootState; rejectValue: RejectPayload }
>('blogs/fetchBlogById', async (id, { getState, rejectWithValue }) => {
  try {
    const blog = await fetchBlogByIdApi(id);
    if (blog) return blog;

    // Fallback to local drafts or already loaded items if backend returns empty
    const state = getState().blogs;
    const localMatch =
      state.localDrafts.find((b) => b.id === id) ?? state.items.find((b) => b.id === id);
    if (localMatch) return localMatch;

    return rejectWithValue({ message: 'Blog not found.', status: 404 });
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({
        message: err.message,
        details: err.details,
        status: err.status,
      });
    }
    return rejectWithValue({ message: 'Failed to load blog.' });
  }
});

export const createBlogThunk = createAsyncThunk<
  Blog,
  CreateBlogPayload,
  { state: RootState; rejectValue: RejectPayload }
>('blogs/createBlog', async (payload, { getState, rejectWithValue }) => {
  const token = getState().auth.accessToken;
  if (!token) {
    return rejectWithValue({ message: 'Please sign in to publish a blog.', status: 401 });
  }

  try {
    return await createBlogApi(token, payload);
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({
        message: err.message,
        details: err.details,
        status: err.status,
      });
    }
    return rejectWithValue({ message: 'Failed to create blog.' });
  }
});

export const createBlogPipelineThunk = createAsyncThunk<
  Blog,
  CreateBlogPipelinePayload,
  { state: RootState; rejectValue: RejectPayload }
>('blogs/createBlogPipeline', async (payload, { getState, rejectWithValue }) => {
  const token = getState().auth.accessToken;
  if (!token) {
    return rejectWithValue({ message: 'Please sign in to publish a blog.', status: 401 });
  }

  try {
    return await createBlogPipelineApi(token, payload);
  } catch (err) {
    if (err instanceof ApiError) {
      return rejectWithValue({
        message: err.message,
        details: err.details,
        status: err.status,
      });
    }
    return rejectWithValue({ message: 'Failed to publish blog pipeline.' });
  }
});

const blogsSlice = createSlice({
  name: 'blogs',
  initialState,
  reducers: {
    setBlogScope(state, action: PayloadAction<BlogScope>) {
      state.scope = action.payload;
    },
    setBlogSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setBlogTopicFilter(state, action: PayloadAction<string>) {
      state.selectedTopicId = action.payload;
    },
    clearCreateBlogError(state) {
      state.createError = null;
      state.createFieldErrors = [];
      if (state.createStatus === 'failed') {
        state.createStatus = 'idle';
      }
    },
    /** Mocked Bookmark Toggle (until POST/DELETE /bookmarks exists) */
    toggleBookmarkMock(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.bookmarkedIds.includes(id)) {
        state.bookmarkedIds = state.bookmarkedIds.filter((item) => item !== id);
      } else {
        state.bookmarkedIds = [...state.bookmarkedIds, id];
      }
      persistBookmarks(state.bookmarkedIds);
    },
    /** Mocked Blog Update (until PATCH /blogs/:id exists) */
    updateBlogMock(state, action: PayloadAction<{ id: string; changes: UpdateBlogPayload }>) {
      const { id, changes } = action.payload;
      const updatedAt = new Date().toISOString();
      state.mockOverridesById[id] = {
        ...state.mockOverridesById[id],
        ...changes,
        updated_at: updatedAt,
      };
      if (state.selectedBlog && state.selectedBlog.id === id) {
        state.selectedBlog = {
          ...state.selectedBlog,
          ...changes,
          updated_at: updatedAt,
        };
      }
      state.localDrafts = state.localDrafts.map((draft) =>
        draft.id === id ? { ...draft, ...changes, updated_at: updatedAt } : draft,
      );
    },
    /** Mocked Blog Delete (until DELETE /blogs/:id exists) */
    deleteBlogMock(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (!state.mockDeletedIds.includes(id)) {
        state.mockDeletedIds.push(id);
      }
      state.localDrafts = state.localDrafts.filter((draft) => draft.id !== id);
      if (state.selectedBlog?.id === id) {
        state.selectedBlog = null;
      }
    },
    resetBlogsState(state) {
      state.localDrafts = [];
      state.mockOverridesById = {};
      state.mockDeletedIds = [];
      state.scope = 'all';
      state.createStatus = 'idle';
      state.createError = null;
      state.createFieldErrors = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Blogs
      .addCase(fetchBlogsThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchBlogsThunk.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.data;
        state.meta = action.payload.meta;
        state.error = null;
      })
      .addCase(fetchBlogsThunk.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message ?? 'Failed to load blogs.';
      })

      // Fetch Blog By ID
      .addCase(fetchBlogByIdThunk.pending, (state) => {
        state.detailStatus = 'loading';
        state.detailError = null;
      })
      .addCase(fetchBlogByIdThunk.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        const override = state.mockOverridesById[action.payload.id];
        state.selectedBlog = override ? { ...action.payload, ...override } : action.payload;
        state.detailError = null;
      })
      .addCase(fetchBlogByIdThunk.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.detailError = action.payload?.message ?? 'Failed to load blog.';
      })

      // Create Blog
      .addCase(createBlogThunk.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
        state.createFieldErrors = [];
      })
      .addCase(createBlogThunk.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.createError = null;
        state.createFieldErrors = [];

        const created = action.payload;
        if (created.status === 'draft') {
          state.localDrafts = [created, ...state.localDrafts.filter((d) => d.id !== created.id)];
        } else {
          state.items = [created, ...state.items.filter((b) => b.id !== created.id)];
          if (state.meta) {
            state.meta.total += 1;
          }
        }
      })
      .addCase(createBlogThunk.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload?.message ?? 'Failed to create blog.';
        state.createFieldErrors = action.payload?.details ?? [];
      })

      // Create Blog Pipeline
      .addCase(createBlogPipelineThunk.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
        state.createFieldErrors = [];
      })
      .addCase(createBlogPipelineThunk.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.createError = null;
        state.createFieldErrors = [];

        const created = action.payload;
        if (created.status === 'draft') {
          state.localDrafts = [created, ...state.localDrafts.filter((d) => d.id !== created.id)];
        } else {
          state.items = [created, ...state.items.filter((b) => b.id !== created.id)];
          if (state.meta) {
            state.meta.total += 1;
          }
        }
      })
      .addCase(createBlogPipelineThunk.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload?.message ?? 'Failed to publish blog pipeline.';
        state.createFieldErrors = action.payload?.details ?? [];
      });
  },
});

export const {
  setBlogScope,
  setBlogSearchQuery,
  setBlogTopicFilter,
  clearCreateBlogError,
  toggleBookmarkMock,
  updateBlogMock,
  deleteBlogMock,
  resetBlogsState,
} = blogsSlice.actions;

export default blogsSlice.reducer;
