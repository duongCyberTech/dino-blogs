import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Topic } from '../../api/topics.api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchTopicSubtopicsThunk } from '../../store/slices/topicsSlice';

interface TopicTreeRowProps {
  topic: Topic;
  isMine: boolean;
  canManage: boolean;
  onAddSubtopic: (topicId: string) => void;
}

export function TopicTreeRow({ topic, isMine, canManage, onAddSubtopic }: TopicTreeRowProps) {
  const dispatch = useAppDispatch();
  const [expanded, setExpanded] = useState(false);

  const subtopics = useAppSelector((state) => state.topics.subtopicsByTopicId[topic.id]);
  const subtopicsStatus = useAppSelector(
    (state) => state.topics.subtopicsStatusByTopicId[topic.id] ?? 'idle',
  );
  const subtopicsError = useAppSelector(
    (state) => state.topics.subtopicsErrorByTopicId[topic.id] ?? null,
  );

  function handleToggleExpand() {
    const next = !expanded;
    setExpanded(next);
    if (next && subtopicsStatus === 'idle') {
      void dispatch(fetchTopicSubtopicsThunk({ topicId: topic.id, maxDepth: 3 }));
    }
  }

  return (
    <div className="border-b border-[var(--border-default)] last:border-b-0">
      <div className="flex flex-col justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[var(--bg-subtle)] sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <button
            type="button"
            onClick={handleToggleExpand}
            aria-expanded={expanded}
            aria-label={expanded ? `Collapse ${topic.title} subtopics` : `Expand ${topic.title} subtopics`}
            className="mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/topics/${topic.id}`}
                className="text-[0.95rem] font-bold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
              >
                {topic.title}
              </Link>
              {isMine && (
                <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-text)]">
                  Mine
                </span>
              )}
              {subtopicsStatus === 'succeeded' && (
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {subtopics?.length ?? 0} subtopic{subtopics?.length === 1 ? '' : 's'}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">{topic.content}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 pl-9 sm:pl-0">
          {canManage && (
            <button
              type="button"
              onClick={() => onAddSubtopic(topic.id)}
              className="cursor-pointer rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
            >
              + Subtopic
            </button>
          )}
          <Link
            to={`/topics/${topic.id}`}
            className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
          >
            Explore
          </Link>
        </div>
      </div>

      {/* Expanded Subtopics */}
      {expanded && (
        <div className="border-t border-[var(--border-default)] bg-[var(--bg-subtle)]/70">
          {subtopicsStatus === 'loading' && (
            <div className="px-12 py-3 font-mono text-xs text-[var(--text-muted)]">
              Loading subtopics...
            </div>
          )}

          {subtopicsStatus === 'failed' && (
            <div className="flex items-center justify-between gap-2 px-12 py-3 text-xs text-[var(--status-error)]">
              <span>{subtopicsError ?? 'Could not load subtopics.'}</span>
              <button
                type="button"
                onClick={() =>
                  void dispatch(fetchTopicSubtopicsThunk({ topicId: topic.id, maxDepth: 3 }))
                }
                className="cursor-pointer font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {subtopicsStatus === 'succeeded' && (!subtopics || subtopics.length === 0) && (
            <div className="px-12 py-3 text-xs text-[var(--text-muted)]">
              No subtopics nested under this topic yet.
            </div>
          )}

          {subtopicsStatus === 'succeeded' &&
            subtopics &&
            subtopics.map((node) => (
              <div
                key={node.id}
                style={{ paddingLeft: `${28 + Math.min(node.depth, 4) * 20}px` }}
                className="flex items-center justify-between gap-3 border-t border-[var(--border-default)]/70 py-2.5 pr-5 transition-colors hover:bg-[var(--bg-muted)]/50"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="font-mono text-xs text-[var(--border-strong)] select-none">
                    └─
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/topics/${node.id}`}
                        className="truncate text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                      >
                        {node.title}
                      </Link>
                      <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
                        Depth {node.depth}
                      </span>
                    </div>
                    <p className="truncate text-xs text-[var(--text-secondary)]">{node.content}</p>
                  </div>
                </div>

                <Link
                  to={`/topics/${node.id}`}
                  className="shrink-0 text-xs font-semibold text-[var(--accent-text)] hover:underline"
                >
                  Open →
                </Link>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
