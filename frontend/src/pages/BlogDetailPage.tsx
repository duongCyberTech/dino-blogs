import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CreateBlogModal } from '../components/blogs/CreateBlogModal';
import { AppLayout } from '../components/layout/AppLayout';
import {
  estimateReadTime,
  getMockAuthorDisplay,
  getMockSectionsForBlog,
} from '../mocks/blogs.mock';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  deleteBlogMock,
  fetchBlogByIdThunk,
  toggleBookmarkMock,
} from '../store/slices/blogsSlice';
import { fetchTopicsThunk } from '../store/slices/topicsSlice';
import { showToast } from '../store/slices/uiSlice';

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Just now';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function renderFormattedContent(content: string) {
  const blocks = content.split(/\n{2,}/).filter((block) => block.trim().length > 0);

  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      if (level === 1) {
        return (
          <h2
            key={idx}
            className="mt-8 mb-3 text-2xl font-extrabold tracking-[-0.02em] text-[var(--text-primary)]"
          >
            {text}
          </h2>
        );
      }
      if (level === 2) {
        return (
          <h3
            key={idx}
            className="mt-7 mb-2.5 text-xl font-bold tracking-[-0.015em] text-[var(--text-primary)]"
          >
            {text}
          </h3>
        );
      }
      return (
        <h4 key={idx} className="mt-5 mb-2 text-lg font-semibold text-[var(--text-primary)]">
          {text}
        </h4>
      );
    }

    return (
      <p
        key={idx}
        className="mb-4 whitespace-pre-line text-[1rem] leading-[1.75] text-[var(--text-secondary)]"
      >
        {trimmed}
      </p>
    );
  });
}

export function BlogDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { items: topics } = useAppSelector((state) => state.topics);
  const { selectedBlog, detailStatus, detailError, bookmarkedIds } = useAppSelector(
    (state) => state.blogs,
  );

  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    void dispatch(fetchBlogByIdThunk(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (selectedBlog?.title) {
      document.title = `${selectedBlog.title} — Dino Blogs`;
    } else {
      document.title = 'Blog Reader — Dino Blogs';
    }
  }, [selectedBlog?.title]);

  useEffect(() => {
    if (isAuthenticated && topics.length === 0) {
      void dispatch(fetchTopicsThunk({ page: 1, limit: 50 }));
    }
  }, [dispatch, isAuthenticated, topics.length]);

  const ownedTopics = useMemo(() => {
    if (!user) return [];
    return topics.filter((t) => t.user_id === user.id);
  }, [topics, user]);

  const topicObj = useMemo(() => {
    if (!selectedBlog?.topic_id) return null;
    return topics.find((t) => t.id === selectedBlog.topic_id) ?? null;
  }, [selectedBlog, topics]);

  const sections = useMemo(() => {
    if (!selectedBlog) return [];
    return getMockSectionsForBlog(selectedBlog.id, selectedBlog.content);
  }, [selectedBlog]);

  const isBookmarked = Boolean(selectedBlog && bookmarkedIds.includes(selectedBlog.id));
  const isMine = Boolean(selectedBlog && user && selectedBlog.author_id === user.id);

  function handleBookmark() {
    if (!selectedBlog) return;
    dispatch(toggleBookmarkMock(selectedBlog.id));
    dispatch(
      showToast({
        message: isBookmarked ? 'Removed from reading list' : 'Saved to reading list (mock)',
        type: isBookmarked ? 'info' : 'success',
      }),
    );
  }

  function handleDelete() {
    if (!selectedBlog) return;
    dispatch(deleteBlogMock(selectedBlog.id));
    dispatch(
      showToast({
        message: `Removed "${selectedBlog.title}" locally (mock — DELETE /blogs/:id pending).`,
        type: 'info',
      }),
    );
    navigate('/blogs');
  }

  return (
    <AppLayout>
      {/* Back / Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Blogs
        </Link>
        {selectedBlog?.topic_id && (
          <>
            <span>/</span>
            <Link
              to={`/topics/${selectedBlog.topic_id}`}
              className="font-mono text-[var(--accent-text)] hover:underline"
            >
              {topicObj?.title ?? `Topic #${selectedBlog.topic_id.slice(0, 6)}`}
            </Link>
          </>
        )}
      </div>

      {/* Loading State */}
      {detailStatus === 'loading' && (!selectedBlog || selectedBlog.id !== id) ? (
        <div className="mx-auto max-w-[820px] animate-pulse space-y-4">
          <div className="h-6 w-32 rounded-full bg-[var(--bg-muted)]" />
          <div className="h-10 w-3/4 rounded-lg bg-[var(--bg-muted)]" />
          <div className="h-5 w-1/2 rounded-md bg-[var(--bg-muted)]" />
          <div className="mt-8 h-64 w-full rounded-2xl bg-[var(--bg-muted)]" />
        </div>
      ) : detailStatus === 'failed' || !selectedBlog ? (
        /* Error / Not Found State */
        <div className="mx-auto flex max-w-[540px] flex-col items-center rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <h1 className="mb-2 text-2xl font-extrabold tracking-[-0.02em]">Blog not found</h1>
          <p className="mb-6 text-sm text-[var(--text-secondary)]">
            {detailError ?? 'The blog post you are looking for does not exist or was removed.'}
          </p>
          <Link
            to="/blogs"
            className="rounded-[10px] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)]"
          >
            Back to Blogs
          </Link>
        </div>
      ) : (
        /* 2-Column Editorial Reader */
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_280px]">
          <article className="min-w-0 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-9">
            {/* Article Badges & Actions */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent-text)]">
                  {topicObj?.title ??
                    (selectedBlog.topic_id
                      ? `Topic #${selectedBlog.topic_id.slice(0, 6)}`
                      : 'General')}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold capitalize ${
                    selectedBlog.status === 'published'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-amber-500/35 bg-amber-500/12 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {selectedBlog.status}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleBookmark}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isBookmarked
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill={isBookmarked ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                  {isBookmarked ? 'Saved' : 'Save'}
                </button>

                {isMine && (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditModalOpen(true)}
                      className="cursor-pointer rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="cursor-pointer rounded-[10px] border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--status-error)] transition-colors hover:bg-[var(--status-error)] hover:text-white"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Title */}
            <h1 className="mb-5 text-3xl leading-[1.18] font-extrabold tracking-[-0.03em] text-[var(--text-primary)] sm:text-[2.25rem]">
              {selectedBlog.title}
            </h1>

            {/* Author & Meta Bar */}
            {(() => {
              const author = getMockAuthorDisplay(selectedBlog.author_id, user);
              return (
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--border-default)] py-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-obsidian-950 font-mono text-xs font-bold text-white dark:bg-blue-600">
                      {author.initials}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--text-primary)]">
                          {author.name}
                        </span>
                        {author.isMocked && (
                          <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                            mock author
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs text-[var(--text-muted)]">{author.handle}</p>
                    </div>
                  </div>

                  <div className="font-mono text-xs text-[var(--text-muted)]">
                    {formatDate(selectedBlog.created_at)} · {estimateReadTime(selectedBlog.content)}
                  </div>
                </div>
              );
            })()}

            {/* Article Body */}
            <div className="prose-editorial">{renderFormattedContent(selectedBlog.content)}</div>
          </article>

          {/* Right Sticky Sidebar: Section Tree Outline (Mocked until GET /blogs/:id/sections) */}
          <aside className="sticky top-24 flex flex-col gap-4">
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Section Tree
                </span>
                <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-muted)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                  Mock
                </span>
              </div>

              <ul className="flex list-none flex-col gap-2">
                {sections.map((section) => (
                  <li
                    key={section.id}
                    style={{ paddingLeft: `${section.depth * 12}px` }}
                    className="rounded-lg border border-transparent bg-[var(--bg-subtle)] px-3 py-2 text-xs transition-colors hover:border-[var(--accent-border)]"
                  >
                    <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                      <span className="font-mono text-[11px] text-[var(--accent-primary)]">
                        {section.order}
                      </span>
                      <span className="truncate">{section.title}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-muted)]">
                      {section.summary}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-4 text-xs text-[var(--text-secondary)]">
              <p className="mb-1 font-semibold text-[var(--text-primary)]">Article Metadata</p>
              <dl className="space-y-1 font-mono text-[11px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Blog ID</dt>
                  <dd className="truncate text-[var(--text-primary)]">
                    {selectedBlog.id.slice(0, 8)}…
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Sections</dt>
                  <dd className="text-[var(--text-primary)]">{sections.length} (mock)</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      )}

      {/* Edit Modal */}
      {selectedBlog && (
        <CreateBlogModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          ownedTopics={ownedTopics}
          editingBlog={selectedBlog}
        />
      )}
    </AppLayout>
  );
}
