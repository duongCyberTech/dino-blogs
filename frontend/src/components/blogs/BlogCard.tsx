import { Link } from 'react-router-dom';
import type { Blog } from '../../api/blogs.api';
import {
  buildExcerpt,
  estimateReadTime,
  getMockAuthorDisplay,
} from '../../mocks/blogs.mock';

interface BlogCardProps {
  blog: Blog;
  topicTitle?: string;
  isMine: boolean;
  isBookmarked: boolean;
  currentUser?: { id: string; username?: string; email?: string } | null;
  onToggleBookmark: (blogId: string) => void;
  onEdit?: (blog: Blog) => void;
  onDelete?: (blog: Blog) => void;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Just now';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function BlogCard({
  blog,
  topicTitle,
  isMine,
  isBookmarked,
  currentUser,
  onToggleBookmark,
  onEdit,
  onDelete,
}: BlogCardProps) {
  const author = getMockAuthorDisplay(blog.author_id, currentUser);
  const readTime = estimateReadTime(blog.content);
  const excerpt = buildExcerpt(blog.content);
  const topicLabel =
    topicTitle ?? (blog.topic_id ? `Topic #${blog.topic_id.slice(0, 6)}` : 'General');

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-border)] hover:shadow-[var(--shadow-sm)]">
      <div>
        {/* Top Row: Topic + Status + Bookmark */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-text)]">
              {topicLabel}
            </span>
            {blog.status === 'draft' && (
              <span className="inline-flex items-center rounded-full border border-amber-500/35 bg-amber-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                Draft
              </span>
            )}
            {isMine && (
              <span className="inline-flex items-center rounded-full border border-[var(--border-default)] bg-[var(--bg-muted)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                Mine
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleBookmark(blog.id)}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark blog'}
            title={isBookmarked ? 'Saved (mock)' : 'Save for later (mock)'}
            className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
              isBookmarked
                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border-default)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill={isBookmarked ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>

        {/* Title & Excerpt */}
        <Link to={`/blogs/${blog.id}`} className="block">
          <h3 className="mb-2 text-[1.0625rem] leading-[1.35] font-bold tracking-[-0.015em] text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
            {blog.title}
          </h3>
          <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {excerpt}
          </p>
        </Link>
      </div>

      {/* Footer Meta */}
      <div className="border-t border-[var(--border-default)] pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-obsidian-950 font-mono text-[11px] font-bold text-white dark:bg-blue-600">
              {author.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                {author.name}
              </p>
              <p className="font-mono text-[11px] text-[var(--text-muted)]">
                {formatDate(blog.created_at)} · {readTime}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {isMine && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(blog)}
                title="Edit blog (mock until PATCH /blogs/:id)"
                aria-label="Edit blog"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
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
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
            )}
            {isMine && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(blog)}
                title="Delete blog (mock until DELETE /blogs/:id)"
                aria-label="Delete blog"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error)]"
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
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </button>
            )}
            <Link
              to={`/blogs/${blog.id}`}
              className="ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-soft)]"
            >
              Read
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
