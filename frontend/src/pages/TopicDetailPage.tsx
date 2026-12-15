import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { isTopicRootOwner } from '../api/topics.api';
import { AppLayout } from '../components/layout/AppLayout';
import { CreateTopicModal } from '../components/topics/CreateTopicModal';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchTopicsThunk,
  fetchTopicSubtopicsThunk,
  type KnownTopicNode,
} from '../store/slices/topicsSlice';

const DEPTH_OPTIONS = [1, 2, 3, 5] as const;
const SEARCH_DEBOUNCE_MS = 300;

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TopicDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();

  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const {
    items,
    status: listStatus,
    knownNodesById,
    subtopicsByTopicId,
    subtopicsStatusByTopicId,
    subtopicsErrorByTopicId,
  } = useAppSelector((state) => state.topics);

  const [maxDepth, setMaxDepth] = useState<number>(3);
  const [subtopicSearch, setSubtopicSearch] = useState('');
  const [debouncedSubtopicSearch, setDebouncedSubtopicSearch] = useState('');
  const [modalParent, setModalParent] = useState<{ id: string; title: string } | null>(null);

  const rootTopic = useMemo(() => items.find((item) => item.id === id) ?? null, [items, id]);
  const knownNode = id ? knownNodesById[id] ?? null : null;
  const currentNode = rootTopic ?? knownNode;
  const currentDepth = rootTopic ? 0 : knownNode?.depth ?? 0;
  const currentRootTopicId = rootTopic ? rootTopic.id : knownNode?.rootTopicId ?? null;

  const subtopics = id ? subtopicsByTopicId[id] ?? [] : [];
  const subtopicsStatus = id ? subtopicsStatusByTopicId[id] ?? 'idle' : 'idle';
  const subtopicsError = id ? subtopicsErrorByTopicId[id] ?? null : null;

  const breadcrumbAncestors = useMemo(() => {
    if (!id || !knownNode || currentDepth === 0) return [];
    const chain: Array<{ id: string; title: string } | { id: null; title: '…' }> = [];
    const seen = new Set<string>([id]);
    let cursor: KnownTopicNode | undefined = knownNode;

    while (cursor?.parentTopicId && !seen.has(cursor.parentTopicId)) {
      seen.add(cursor.parentTopicId);
      const parentNode: KnownTopicNode | undefined = knownNodesById[cursor.parentTopicId];
      if (!parentNode) break;
      chain.unshift({ id: parentNode.id, title: parentNode.title });
      cursor = parentNode;
    }

    if (cursor && cursor.depth > 0 && cursor.rootTopicId && !seen.has(cursor.rootTopicId)) {
      const rootNode = knownNodesById[cursor.rootTopicId];
      if (rootNode) {
        if (cursor.depth > 1) {
          chain.unshift({ id: null, title: '…' });
        }
        chain.unshift({ id: rootNode.id, title: rootNode.title });
      }
    }

    return chain;
  }, [id, knownNode, currentDepth, knownNodesById]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSubtopicSearch(subtopicSearch.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [subtopicSearch]);

  useEffect(() => {
    if (!isAuthenticated || !id) return;
    void dispatch(
      fetchTopicSubtopicsThunk({
        topicId: id,
        maxDepth,
        search: debouncedSubtopicSearch || undefined,
      }),
    );
  }, [dispatch, isAuthenticated, id, maxDepth, debouncedSubtopicSearch]);

  useEffect(() => {
    if (!isAuthenticated || currentNode || listStatus !== 'idle') return;
    void dispatch(fetchTopicsThunk({ page: 1, limit: 50 }));
  }, [dispatch, isAuthenticated, currentNode, listStatus]);

  // Cold-load fallback: if navigating directly to a subtopic URL, resolve its metadata & root owner from loaded roots
  useEffect(() => {
    if (!isAuthenticated || !id || currentNode || listStatus !== 'succeeded') return;
    const rootsToInspect = [...items].sort((a, b) => {
      const aOwned = isTopicRootOwner(a, user?.id) ? 0 : 1;
      const bOwned = isTopicRootOwner(b, user?.id) ? 0 : 1;
      return aOwned - bOwned;
    });
    for (const root of rootsToInspect) {
      const rootSubStatus = subtopicsStatusByTopicId[root.id] ?? 'idle';
      if (rootSubStatus === 'idle') {
        void dispatch(fetchTopicSubtopicsThunk({ topicId: root.id, maxDepth: 5 }));
      }
    }
  }, [dispatch, isAuthenticated, id, currentNode, listStatus, items, user?.id, subtopicsStatusByTopicId]);

  if (!isAuthenticated) {
    return (
      <AppLayout>
        <section className="mx-auto flex max-w-[540px] flex-col items-center rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <h1 className="mb-2 text-2xl font-extrabold tracking-[-0.02em]">
            Sign in to inspect this Topic
          </h1>
          <p className="mb-6 text-sm text-[var(--text-secondary)]">
            Topic details and subtopic trees require an authenticated session.
          </p>
          <Link
            to="/login"
            className="rounded-[10px] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)]"
          >
            Go to Login
          </Link>
        </section>
      </AppLayout>
    );
  }

  if (!id) {
    return (
      <AppLayout>
        <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="mb-4 text-sm text-[var(--text-secondary)]">Invalid topic identifier.</p>
          <Link
            to="/topics"
            className="rounded-[10px] bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Topics
          </Link>
        </div>
      </AppLayout>
    );
  }

  const canManage = rootTopic
    ? isTopicRootOwner(rootTopic, user?.id)
    : Boolean(knownNode && user?.id && knownNode.rootOwnerId === user.id);

  function openAddSubtopicModal(target: { id: string; title: string }) {
    setModalParent(target);
  }

  return (
    <AppLayout>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 font-mono text-xs">
        <Link
          to="/topics"
          className="font-semibold text-[var(--accent-text)] transition-colors hover:underline"
        >
          Topics
        </Link>
        {breadcrumbAncestors.map((crumb, idx) => (
          <span key={crumb.id ?? `ellipsis-${idx}`} className="inline-flex items-center gap-2">
            <span className="text-[var(--text-muted)]">/</span>
            {crumb.id ? (
              <Link
                to={`/topics/${crumb.id}`}
                className="font-semibold text-[var(--accent-text)] transition-colors hover:underline"
              >
                {crumb.title}
              </Link>
            ) : (
              <span className="text-[var(--text-muted)]">{crumb.title}</span>
            )}
          </span>
        ))}
        <span className="text-[var(--text-muted)]">/</span>
        <span className="truncate text-[var(--text-secondary)]">
          {currentNode ? currentNode.title : id}
        </span>
      </nav>

      {/* Topic Overview Card */}
      <section className="mb-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--text-primary)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--bg-canvas)]">
                {currentDepth > 0 ? `Subtopic · Depth ${currentDepth}` : 'Root Topic'}
              </span>
              {canManage && (
                <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-text)]">
                  Root Owner
                </span>
              )}
              {currentNode && !canManage && (
                <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-muted)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                  Read-only
                </span>
              )}
              <span className="font-mono text-xs text-[var(--text-muted)]">{id}</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-[var(--text-primary)] sm:text-3xl">
              {currentNode ? currentNode.title : `Topic ${id.slice(0, 8)}`}
            </h1>

            {currentNode ? (
              <p className="mt-2 max-w-[760px] text-sm leading-relaxed text-[var(--text-secondary)]">
                {currentNode.content}
              </p>
            ) : (
              <p className="mt-2 max-w-[760px] rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs text-[var(--accent-text)]">
                Topic title and description were not found in the currently loaded page. The backend{' '}
                <code className="font-mono font-semibold">GET /topics/:id</code> endpoint currently
                returns descendant subtopics only.
              </p>
            )}

            {currentNode && (currentNode.created_at || currentNode.updated_at) && (
              <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--text-muted)]">
                {currentNode.created_at && <span>Created {formatDate(currentNode.created_at)}</span>}
                {currentNode.created_at && currentNode.updated_at && <span>•</span>}
                {currentNode.updated_at && <span>Updated {formatDate(currentNode.updated_at)}</span>}
              </div>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link
              to="/topics"
              className="rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              ← All Topics
            </Link>
            {canManage && (
              <button
                type="button"
                onClick={() =>
                  openAddSubtopicModal({
                    id,
                    title: currentNode ? currentNode.title : `Topic ${id.slice(0, 8)}`,
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-blue)]"
              >
                <svg
                  width="14"
                  height="14"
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
                Add Subtopic
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Subtopics Hierarchy Section */}
      <section className="mb-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold tracking-[-0.02em] text-[var(--text-primary)]">
              Subtopic Tree
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Nested descendants fetched from{' '}
              <code className="font-mono">
                GET /topics/:id?max_depth={maxDepth}
                {debouncedSubtopicSearch ? `&search=${debouncedSubtopicSearch}` : ''}
              </code>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] sm:w-[240px]">
              <svg
                width="14"
                height="14"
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
                value={subtopicSearch}
                onChange={(e) => setSubtopicSearch(e.target.value)}
                placeholder="Search subtopics..."
                aria-label="Search subtopics"
                className="h-9 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[var(--text-muted)]">Max Depth:</span>
              <div className="inline-flex rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-muted)] p-1">
                {DEPTH_OPTIONS.map((depth) => (
                  <button
                    key={depth}
                    type="button"
                    onClick={() => setMaxDepth(depth)}
                    className={`cursor-pointer rounded-[7px] px-2.5 py-1 font-mono text-xs font-semibold transition-all ${
                      maxDepth === depth
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {depth}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {subtopicsStatus === 'failed' && subtopicsError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] px-5 py-4 text-sm text-[var(--status-error)]"
          >
            <span>{subtopicsError}</span>
            <button
              type="button"
              onClick={() =>
                void dispatch(
                  fetchTopicSubtopicsThunk({
                    topicId: id,
                    maxDepth,
                    search: debouncedSubtopicSearch || undefined,
                  }),
                )
              }
              className="cursor-pointer rounded-lg border border-[var(--status-error)]/40 px-3 py-1 text-xs font-semibold hover:bg-[var(--status-error)] hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {subtopicsStatus === 'loading' ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]"
              />
            ))}
          </div>
        ) : subtopics.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-10 text-center">
            <p className="mb-1 text-sm font-bold text-[var(--text-primary)]">
              {debouncedSubtopicSearch
                ? `No subtopics matching "${debouncedSubtopicSearch}"`
                : `No subtopics found at depth ≤ ${maxDepth}`}
            </p>
            <p className="mb-4 text-xs text-[var(--text-secondary)]">
              {debouncedSubtopicSearch
                ? 'Try a different search term or clear the search filter.'
                : canManage
                  ? 'Add a subtopic underneath this node to expand the knowledge hierarchy.'
                  : 'Only the root owner of this topic tree can add or modify subtopics.'}
            </p>
            {debouncedSubtopicSearch ? (
              <button
                type="button"
                onClick={() => setSubtopicSearch('')}
                className="cursor-pointer rounded-[10px] border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
              >
                Clear Search
              </button>
            ) : (
              canManage && (
                <button
                  type="button"
                  onClick={() =>
                    openAddSubtopicModal({
                      id,
                      title: currentNode ? currentNode.title : `Topic ${id.slice(0, 8)}`,
                    })
                  }
                  className="cursor-pointer rounded-[10px] bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  + Add Subtopic
                </button>
              )
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
            {subtopics.map((node) => (
              <div
                key={node.id}
                style={{ paddingLeft: `${16 + Math.min(node.depth - 1, 4) * 24}px` }}
                className="flex flex-col justify-between gap-2 border-b border-[var(--border-default)] py-3.5 pr-5 transition-colors last:border-b-0 hover:bg-[var(--bg-subtle)] sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="mt-0.5 font-mono text-xs text-[var(--border-strong)] select-none">
                    └─
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/topics/${node.id}`}
                        className="text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {node.title}
                      </Link>
                      <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-text)]">
                        Depth {node.depth}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{node.content}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 pl-6 sm:pl-0">
                  {node.updated_at && (
                    <span className="mr-1 font-mono text-[11px] text-[var(--text-muted)]">
                      {formatDate(node.updated_at)}
                    </span>
                  )}
                  {canManage && (
                    <button
                      type="button"
                      onClick={() =>
                        openAddSubtopicModal({
                          id: node.id,
                          title: node.title,
                        })
                      }
                      title={`Create a subtopic under ${node.title}`}
                      className="cursor-pointer rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
                    >
                      + Subtopic
                    </button>
                  )}
                  <Link
                    to={`/topics/${node.id}`}
                    className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
                  >
                    Inspect →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related Blogs Placeholder (Missing API) */}
      <section className="rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-subtle)] px-6 py-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">Blogs in this Topic</h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Pending backend API (<code className="font-mono">GET /topics/:id/blogs</code> or{' '}
              <code className="font-mono">GET /blogs?topic_id=:id</code>).
            </p>
          </div>
          <span className="self-start rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
            API Pending
          </span>
        </div>
      </section>

      {canManage && (
        <CreateTopicModal
          isOpen={Boolean(modalParent)}
          onClose={() => setModalParent(null)}
          topics={items}
          lockedParent={modalParent}
          onCreated={() => {
            const targetParentId = modalParent?.id ?? null;
            void dispatch(
              fetchTopicSubtopicsThunk({
                topicId: id,
                maxDepth,
                search: debouncedSubtopicSearch || undefined,
              }),
            );
            if (targetParentId && targetParentId !== id && subtopicsByTopicId[targetParentId]) {
              void dispatch(fetchTopicSubtopicsThunk({ topicId: targetParentId, maxDepth: 3 }));
            }
            if (
              currentRootTopicId &&
              currentRootTopicId !== id &&
              subtopicsByTopicId[currentRootTopicId]
            ) {
              void dispatch(
                fetchTopicSubtopicsThunk({ topicId: currentRootTopicId, maxDepth: 3 }),
              );
            }
          }}
        />
      )}
    </AppLayout>
  );
}
