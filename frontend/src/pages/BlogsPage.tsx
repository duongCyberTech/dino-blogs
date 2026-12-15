import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Blog } from '../api/blogs.api';
import { BlogCard } from '../components/blogs/BlogCard';
import { CreateBlogModal } from '../components/blogs/CreateBlogModal';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  deleteBlogMock,
  fetchBlogsThunk,
  setBlogScope,
  setBlogSearchQuery,
  setBlogTopicFilter,
  toggleBookmarkMock,
  type BlogScope,
} from '../store/slices/blogsSlice';
import { fetchTopicsThunk } from '../store/slices/topicsSlice';
import { showToast } from '../store/slices/uiSlice';

const PAGE_LIMIT = 12;
const SEARCH_DEBOUNCE_MS = 300;

export function BlogsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { items: topics } = useAppSelector((state) => state.topics);
  const {
    items,
    meta,
    status,
    error,
    scope,
    searchQuery,
    selectedTopicId,
    bookmarkedIds,
    localDrafts,
    mockOverridesById,
    mockDeletedIds,
  } = useAppSelector((state) => state.blogs);

  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery.trim());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    document.title = 'Blogs — Dino Blogs';
    void dispatch(
      fetchBlogsThunk({
        page,
        limit: PAGE_LIMIT,
        search: debouncedSearch || undefined,
      }),
    );
  }, [dispatch, page, debouncedSearch]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (topics.length === 0) {
      void dispatch(fetchTopicsThunk({ page: 1, limit: 50 }));
    }
  }, [dispatch, isAuthenticated, topics.length]);

  const topicTitleById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const topic of topics) {
      map[topic.id] = topic.title;
    }
    return map;
  }, [topics]);

  const ownedTopics = useMemo(() => {
    if (!user) return [];
    return topics.filter((topic) => topic.user_id === user.id);
  }, [topics, user]);

  // Apply mocked local edits & deletes over fetched items
  const effectivePublishedBlogs = useMemo(() => {
    return items
      .filter((blog) => !mockDeletedIds.includes(blog.id))
      .map((blog) => (mockOverridesById[blog.id] ? { ...blog, ...mockOverridesById[blog.id] } : blog));
  }, [items, mockDeletedIds, mockOverridesById]);

  const allCombinedBlogs = useMemo(() => {
    const map = new Map<string, Blog>();
    for (const blog of [...localDrafts, ...effectivePublishedBlogs]) {
      if (!mockDeletedIds.includes(blog.id)) {
        map.set(blog.id, blog);
      }
    }
    return Array.from(map.values());
  }, [localDrafts, effectivePublishedBlogs, mockDeletedIds]);

  const myBlogsCount = useMemo(() => {
    if (!user) return 0;
    return effectivePublishedBlogs.filter((b) => b.author_id === user.id).length;
  }, [effectivePublishedBlogs, user]);

  // Topic filter pills from loaded topics or referenced topic_ids
  const topicPills = useMemo(() => {
    const ids = new Set<string>();
    for (const blog of effectivePublishedBlogs) {
      if (blog.topic_id) ids.add(blog.topic_id);
    }
    for (const topic of topics) {
      ids.add(topic.id);
    }
    return Array.from(ids).map((id) => ({
      id,
      label: topicTitleById[id] ?? `Topic #${id.slice(0, 6)}`,
    }));
  }, [effectivePublishedBlogs, topics, topicTitleById]);

  const visibleBlogs = useMemo(() => {
    let list: Blog[];
    if (scope === 'drafts') {
      list = allCombinedBlogs.filter((b) => b.status === 'draft');
    } else if (scope === 'mine') {
      list = user ? allCombinedBlogs.filter((b) => b.author_id === user.id) : [];
    } else if (scope === 'bookmarked') {
      list = allCombinedBlogs.filter((b) => bookmarkedIds.includes(b.id));
    } else {
      list = effectivePublishedBlogs.filter((b) => b.status === 'published');
    }

    if (selectedTopicId !== 'ALL') {
      list = list.filter((b) => b.topic_id === selectedTopicId);
    }

    // Server-side search handles `all` & `mine`; keep client-side filter for local-only tabs
    const q = searchQuery.trim().toLowerCase();
    if (q && (scope === 'drafts' || scope === 'bookmarked')) {
      list = list.filter((b) => {
        const topicName = (b.topic_id ? topicTitleById[b.topic_id] : '') ?? '';
        return (
          b.title.toLowerCase().includes(q) ||
          b.content.toLowerCase().includes(q) ||
          topicName.toLowerCase().includes(q)
        );
      });
    }

    return list;
  }, [
    scope,
    allCombinedBlogs,
    effectivePublishedBlogs,
    user,
    bookmarkedIds,
    selectedTopicId,
    searchQuery,
    topicTitleById,
  ]);

  function handleOpenCreate() {
    if (!isAuthenticated) {
      dispatch(showToast({ message: 'Please sign in to write a blog.', type: 'info' }));
      navigate('/login');
      return;
    }
    setEditingBlog(null);
    setModalOpen(true);
  }

  function handleEdit(blog: Blog) {
    setEditingBlog(blog);
    setModalOpen(true);
  }

  function handleDelete(blog: Blog) {
    dispatch(deleteBlogMock(blog.id));
    dispatch(
      showToast({
        message: `Removed "${blog.title}" locally (mock — DELETE /blogs/:id pending).`,
        type: 'info',
      }),
    );
  }

  function handleToggleBookmark(blogId: string) {
    const alreadySaved = bookmarkedIds.includes(blogId);
    dispatch(toggleBookmarkMock(blogId));
    dispatch(
      showToast({
        message: alreadySaved ? 'Removed from reading list' : 'Saved to reading list (mock)',
        type: alreadySaved ? 'info' : 'success',
      }),
    );
  }

  return (
    <AppLayout>
      {/* Page Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
            Editorial Publishing
          </p>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[var(--text-primary)]">
            Blogs
          </h1>
          <p className="mt-1 max-w-[620px] text-sm text-[var(--text-secondary)]">
            Discover structured community guides organized around root topics, or publish your own
            articles.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-[10px] bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-blue)] sm:self-auto"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Write Blog
        </button>
      </div>

      {/* Summary KPI Strip */}
      <section aria-label="Blog statistics" className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Published Blogs
          </span>
          <span className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
            {meta?.total ?? effectivePublishedBlogs.length}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Showing on Page
          </span>
          <span className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
            {visibleBlogs.length}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            My Blogs (Page)
          </span>
          <span className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--accent-primary)]">
            {myBlogsCount}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Bookmarked (Mock)
          </span>
          <span className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
            {bookmarkedIds.length}
          </span>
        </div>
      </section>

      {/* Toolbar: Scope Tabs + Search + Refresh */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Blog scope"
            className="inline-flex rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-muted)] p-1"
          >
            {(
              [
                { key: 'all', label: 'All', count: effectivePublishedBlogs.length },
                ...(isAuthenticated
                  ? [
                      { key: 'mine', label: 'My Blogs', count: myBlogsCount },
                      { key: 'drafts', label: 'Drafts', count: localDrafts.length },
                    ]
                  : []),
                { key: 'bookmarked', label: 'Saved', count: bookmarkedIds.length },
              ] as Array<{ key: BlogScope; label: string; count: number }>
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={scope === tab.key}
                onClick={() => dispatch(setBlogScope(tab.key))}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-xs font-semibold transition-all ${
                  scope === tab.key
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
                <span className="rounded-full bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Input (server-side GET /blogs?search=) */}
          <div className="relative min-w-[220px] max-w-[360px] flex-1">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                dispatch(setBlogSearchQuery(e.target.value));
                setPage(1);
              }}
              placeholder="Search blogs by title or content..."
              aria-label="Search blogs"
              className="h-10 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            void dispatch(
              fetchBlogsThunk({
                page,
                limit: PAGE_LIMIT,
                search: debouncedSearch || undefined,
              }),
            )
          }
          disabled={status === 'loading'}
          aria-label="Refresh blogs"
          title="Refresh blogs"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:opacity-50"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={status === 'loading' ? 'animate-spin' : ''}
          >
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
      </div>

      {/* Topic Filter Pills */}
      {topicPills.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by topic">
          <button
            type="button"
            onClick={() => dispatch(setBlogTopicFilter('ALL'))}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              selectedTopicId === 'ALL'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Topics
          </button>
          {topicPills.map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => dispatch(setBlogTopicFilter(pill.id))}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                selectedTopicId === pill.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      )}

      {/* Error State */}
      {status === 'failed' && error && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] px-5 py-4 text-sm text-[var(--status-error)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() =>
              void dispatch(
                fetchBlogsThunk({
                  page,
                  limit: PAGE_LIMIT,
                  search: debouncedSearch || undefined,
                }),
              )
            }
            className="cursor-pointer rounded-lg border border-[var(--status-error)]/40 px-3 py-1 text-xs font-semibold hover:bg-[var(--status-error)] hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {status === 'loading' && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5"
            >
              <div className="mb-4 h-5 w-24 rounded-full bg-[var(--bg-muted)]" />
              <div className="mb-2 h-6 w-4/5 rounded-md bg-[var(--bg-muted)]" />
              <div className="mb-2 h-4 w-full rounded-md bg-[var(--bg-muted)]" />
              <div className="h-4 w-2/3 rounded-md bg-[var(--bg-muted)]" />
            </div>
          ))}
        </div>
      ) : visibleBlogs.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <h2 className="mb-1.5 text-lg font-bold text-[var(--text-primary)]">
            {searchQuery || selectedTopicId !== 'ALL' || scope !== 'all'
              ? 'No matching blogs'
              : 'No published blogs yet'}
          </h2>
          <p className="mb-5 max-w-[400px] text-sm text-[var(--text-secondary)]">
            {scope === 'drafts'
              ? 'Drafts created in this session appear here (GET /blogs currently returns published posts only).'
              : scope === 'bookmarked'
                ? 'Click the bookmark icon on any blog card to save it to your reading list.'
                : searchQuery || selectedTopicId !== 'ALL'
                  ? 'Try clearing your search keyword or topic filter.'
                  : 'Be the first to publish a structured knowledge guide on Dino Blogs.'}
          </p>
          {searchQuery || selectedTopicId !== 'ALL' || scope !== 'all' ? (
            <button
              type="button"
              onClick={() => {
                dispatch(setBlogSearchQuery(''));
                dispatch(setBlogTopicFilter('ALL'));
                dispatch(setBlogScope('all'));
              }}
              className="cursor-pointer rounded-[10px] border border-[var(--border-strong)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="cursor-pointer rounded-[10px] bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)]"
            >
              + Write First Blog
            </button>
          )}
        </div>
      ) : (
        /* Blog Grid */
        <section
          aria-live="polite"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visibleBlogs.map((blog) => {
            const isMine = Boolean(user && blog.author_id === user.id);
            const topicTitle = blog.topic_id ? topicTitleById[blog.topic_id] : undefined;
            return (
              <BlogCard
                key={blog.id}
                blog={blog}
                topicTitle={topicTitle}
                isMine={isMine}
                isBookmarked={bookmarkedIds.includes(blog.id)}
                currentUser={user}
                onToggleBookmark={handleToggleBookmark}
                onEdit={isMine ? handleEdit : undefined}
                onDelete={isMine ? handleDelete : undefined}
              />
            );
          })}
        </section>
      )}

      {/* Pagination Controls */}
      {meta && meta.totalPages > 1 && scope === 'all' && (
        <div className="mt-8 flex items-center justify-between border-t border-[var(--border-default)] pt-5">
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Showing page {meta.page} of {meta.totalPages} ({meta.total} total blogs)
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!meta.hasPrevPage || status === 'loading'}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Previous
            </button>
            <button
              type="button"
              disabled={!meta.hasNextPage || status === 'loading'}
              onClick={() => setPage((p) => p + 1)}
              className="cursor-pointer rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <CreateBlogModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingBlog(null);
        }}
        ownedTopics={ownedTopics}
        editingBlog={editingBlog}
        onSaved={(saved) => {
          if (!editingBlog && saved.status === 'published') {
            void dispatch(
              fetchBlogsThunk({
                page: 1,
                limit: PAGE_LIMIT,
                search: debouncedSearch || undefined,
              }),
            );
            if (page !== 1) setPage(1);
          }
        }}
      />
    </AppLayout>
  );
}
