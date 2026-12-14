import { Link } from 'react-router-dom';
import type { Topic, TopicNode } from '../../api/topics.api';

interface TopicCardProps {
  topic: Topic;
  isMine: boolean;
  canManage: boolean;
  loadedSubtopics?: TopicNode[];
  onAddSubtopic: (topicId: string) => void;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TopicCard({
  topic,
  isMine,
  canManage,
  loadedSubtopics,
  onAddSubtopic,
}: TopicCardProps) {
  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-primary)] hover:shadow-[var(--shadow-lg)]">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[var(--text-primary)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--bg-canvas)]">
              Topic
            </span>
            {isMine && (
              <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-text)]">
                Mine
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {topic.id.slice(0, 8)}
          </span>
        </div>

        <Link
          to={`/topics/${topic.id}`}
          className="group block focus:outline-none"
        >
          <h3 className="mb-1.5 text-lg font-bold leading-snug tracking-[-0.02em] text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
            {topic.title}
          </h3>
        </Link>

        <p className="line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {topic.content}
        </p>

        {loadedSubtopics && loadedSubtopics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {loadedSubtopics.slice(0, 3).map((sub) => (
              <Link
                key={sub.id}
                to={`/topics/${sub.id}`}
                className="inline-flex items-center rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
              >
                {sub.title}
              </Link>
            ))}
            {loadedSubtopics.length > 3 && (
              <span className="inline-flex items-center rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                +{loadedSubtopics.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[var(--border-default)] pt-4">
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {formatDate(topic.created_at)}
        </span>

        <div className="flex items-center gap-1.5">
          {canManage && (
            <button
              type="button"
              onClick={() => onAddSubtopic(topic.id)}
              className="cursor-pointer rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
            >
              + Subtopic
            </button>
          )}
          <Link
            to={`/topics/${topic.id}`}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
          >
            Explore
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
