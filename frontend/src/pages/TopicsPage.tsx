import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { isTopicRootOwner } from '../api/topics.api';
import { AppLayout } from '../components/layout/AppLayout';
import { CreateTopicModal } from '../components/topics/CreateTopicModal';
import { TopicCard } from '../components/topics/TopicCard';
import { TopicTreeRow } from '../components/topics/TopicTreeRow';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchTopicsThunk,
  fetchTopicSubtopicsThunk,
  setTopicScope,
  setTopicSearchQuery,
  setTopicViewMode,
} from '../store/slices/topicsSlice';

const PAGE_LIMIT = 12;
const SEARCH_DEBOUNCE_MS = 300;

export function TopicsPage() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { items, meta, status, error, scope, viewMode, searchQuery, subtopicsByTopicId } =
    useAppSelector((state) => state.topics);

  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery.trim());
  const [modalOpen, setModalOpen] = useState(false);
  const [modalParentId, setModalParentId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void dispatch(
      fetchTopicsThunk({
        page,
        limit: PAGE_LIMIT,
        search: debouncedSearch || undefined,
      }),
    );
  }, [dispatch, isAuthenticated, page, debouncedSearch]);

  const myTopicsCount = useMemo(() => {
    if (!user) return 0;
    return items.filter((topic) => topic.user_id === user.id).length;
  }, [items, user]);

  const filteredTopics = useMemo(() => {
    if (scope === 'mine' && user) {
      return items.filter((topic) => topic.user_id === user.id);
    }
    return items;
  }, [items, scope, user]);

  function openCreateModal(parentId: string | null = null) {
    setModalParentId(parentId);
    setModalOpen(true);
  }

  if (!isAuthenticated) {
    return (
      <AppLayout>
        <section className="mx-auto flex max-w-[540px] flex-col items-center rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </span>
          <h1 className="mb-2 text-2xl font-extrabold tracking-[-0.02em]">Sign in to browse Topics</h1>
          <p className="mb-6 text-sm leading-relaxed text-[var(--text-secondary)]">
            The Topics API requires an authenticated session. Sign in or create an account to
            explore topics, inspect subtopic trees, and create new topic nodes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="rounded-[10px] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-blue)]"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-[10px] border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              Create Account
            </Link>
          </div>
        </section>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* Page Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
            Knowledge Taxonomy
          </p>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[var(--text-primary)]">
            Topics
          </h1>
          <p className="mt-1 max-w-[600px] text-sm text-[var(--text-secondary)]">
            Explore structured topics and nested subtopics across Dino Blogs, or create a new topic
            node.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateModal(null)}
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
          Create Topic
        </button>
      </div>

      {/* Summary KPI Strip */}
      <section
        aria-label="Topic statistics"
        className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Total Topics
          </span>
          <span className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
            {meta?.total ?? items.length}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Showing on Page
          </span>
          <span className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
            {filteredTopics.length}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Created by Me (Page)
          </span>
          <span className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--accent-primary)]">
            {myTopicsCount}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Page
          </span>
          <span className="text-2xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
            {meta ? `${meta.page} / ${Math.max(meta.totalPages, 1)}` : '1 / 1'}
          </span>
        </div>
      </section>

      {/* Filter, Search & View Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {/* Scope Tabs */}
          <div
            role="tablist"
            aria-label="Topic scope"
            className="inline-flex rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-muted)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'all'}
              onClick={() => dispatch(setTopicScope('all'))}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-xs font-semibold transition-all ${
                scope === 'all'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All
              <span className="rounded-full bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                {items.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'mine'}
              onClick={() => dispatch(setTopicScope('mine'))}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-xs font-semibold transition-all ${
                scope === 'mine'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              My Topics
              <span className="rounded-full bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                {myTopicsCount}
              </span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative min-w-[220px] flex-1 max-w-[360px]">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                dispatch(setTopicSearchQuery(e.target.value));
                setPage(1);
              }}
              placeholder="Search topics by title or content..."
              aria-label="Search topics"
              className="h-10 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
            />
          </div>
        </div>

        {/* View Toggle & Refresh */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Layout view"
            className="inline-flex rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-muted)] p-1"
          >
            <button
              type="button"
              onClick={() => dispatch(setTopicViewMode('grid'))}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              Grid
            </button>
            <button
              type="button"
              onClick={() => dispatch(setTopicViewMode('tree'))}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-xs font-semibold transition-all ${
                viewMode === 'tree'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="12" y1="12" x2="21" y2="12" />
                <line x1="12" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="7" y1="12" x2="7.01" y2="12" />
                <line x1="7" y1="18" x2="7.01" y2="18" />
              </svg>
              Tree
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              void dispatch(
                fetchTopicsThunk({
                  page,
                  limit: PAGE_LIMIT,
                  search: debouncedSearch || undefined,
                }),
              )
            }
            disabled={status === 'loading'}
            aria-label="Refresh topics"
            title="Refresh topics"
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
      </div>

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
                fetchTopicsThunk({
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
              className="h-48 animate-pulse rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5"
            >
              <div className="mb-4 h-5 w-20 rounded-full bg-[var(--bg-muted)]" />
              <div className="mb-2 h-6 w-3/4 rounded-md bg-[var(--bg-muted)]" />
              <div className="mb-2 h-4 w-full rounded-md bg-[var(--bg-muted)]" />
              <div className="h-4 w-2/3 rounded-md bg-[var(--bg-muted)]" />
            </div>
          ))}
        </div>
      ) : filteredTopics.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <h2 className="mb-1.5 text-lg font-bold text-[var(--text-primary)]">
            {debouncedSearch || scope === 'mine' ? 'No matching topics' : 'No topics yet'}
          </h2>
          <p className="mb-5 max-w-[380px] text-sm text-[var(--text-secondary)]">
            {debouncedSearch || scope === 'mine'
              ? 'Try adjusting your search query or switching back to All topics.'
              : 'Create your first knowledge topic to start organizing blogs and subtopics.'}
          </p>
          {debouncedSearch || scope === 'mine' ? (
            <button
              type="button"
              onClick={() => {
                dispatch(setTopicSearchQuery(''));
                dispatch(setTopicScope('all'));
                setPage(1);
              }}
              className="cursor-pointer rounded-[10px] border border-[var(--border-strong)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openCreateModal(null)}
              className="cursor-pointer rounded-[10px] bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)]"
            >
              + Create First Topic
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <section
          aria-live="polite"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredTopics.map((topic) => {
            const isMine = Boolean(user && topic.user_id === user.id);
            const canManage = isTopicRootOwner(topic, user?.id);
            return (
              <TopicCard
                key={topic.id}
                topic={topic}
                isMine={isMine}
                canManage={canManage}
                loadedSubtopics={subtopicsByTopicId[topic.id]}
                onAddSubtopic={(parentId) => openCreateModal(parentId)}
              />
            );
          })}
        </section>
      ) : (
        /* Tree View */
        <section
          aria-live="polite"
          className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-subtle)] px-5 py-2.5 text-xs text-[var(--text-muted)]">
            <span>Click the chevron on any topic to load its nested subtopics via API.</span>
            <span className="font-mono">max_depth=3</span>
          </div>
          {filteredTopics.map((topic) => {
            const isMine = Boolean(user && topic.user_id === user.id);
            const canManage = isTopicRootOwner(topic, user?.id);
            return (
              <TopicTreeRow
                key={topic.id}
                topic={topic}
                isMine={isMine}
                canManage={canManage}
                onAddSubtopic={(parentId) => openCreateModal(parentId)}
              />
            );
          })}
        </section>
      )}

      {/* Pagination Controls */}
      {meta && meta.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between border-t border-[var(--border-default)] pt-5">
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Showing page {meta.page} of {meta.totalPages} ({meta.total} total topics)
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

      {/* Create Topic Modal */}
      <CreateTopicModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        topics={items}
        defaultParentId={modalParentId}
        onCreated={() => {
          void dispatch(
            fetchTopicsThunk({
              page: 1,
              limit: PAGE_LIMIT,
              search: debouncedSearch || undefined,
            }),
          );
          if (page !== 1) setPage(1);
          if (modalParentId && subtopicsByTopicId[modalParentId]) {
            void dispatch(fetchTopicSubtopicsThunk({ topicId: modalParentId, maxDepth: 3 }));
          }
        }}
      />
    </AppLayout>
  );
}
