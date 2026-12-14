import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { isTopicRootOwner, type Topic } from '../../api/topics.api';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearCreateTopicError, createTopicThunk } from '../../store/slices/topicsSlice';
import { showToast } from '../../store/slices/uiSlice';

interface CreateTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  topics: Topic[];
  defaultParentId?: string | null;
  lockedParent?: { id: string; title: string } | null;
  onCreated?: (topic: Topic) => void;
}

const MAX_TITLE_LENGTH = 255;

export function CreateTopicModal(props: CreateTopicModalProps) {
  if (!props.isOpen) return null;
  return <CreateTopicModalContent {...props} />;
}

function CreateTopicModalContent({
  onClose,
  topics,
  defaultParentId = null,
  lockedParent = null,
  onCreated,
}: CreateTopicModalProps) {
  const dispatch = useAppDispatch();
  const currentUserId = useAppSelector((state) => state.auth.user?.id);
  const { createStatus, createError, createFieldErrors } = useAppSelector((state) => state.topics);

  const ownedParentTopics = useMemo(
    () => topics.filter((item) => isTopicRootOwner(item, currentUserId)),
    [topics, currentUserId],
  );

  const validDefaultParentId =
    defaultParentId && ownedParentTopics.some((item) => item.id === defaultParentId)
      ? defaultParentId
      : '';

  const [title, setTitle] = useState('');
  const [parentTopicId, setParentTopicId] = useState<string>(
    lockedParent?.id ?? validDefaultParentId,
  );
  const [content, setContent] = useState('');
  const [titleError, setTitleError] = useState('');
  const [contentError, setContentError] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);
  const isSubmitting = createStatus === 'loading';

  useEffect(() => {
    dispatch(clearCreateTopicError());
    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [dispatch]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSubmitting, onClose]);

  const selectedParent =
    lockedParent ??
    (parentTopicId ? ownedParentTopics.find((item) => item.id === parentTopicId) ?? null : null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTitleError('');
    setContentError('');

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    let hasError = false;

    if (!trimmedTitle) {
      setTitleError('Topic title is required.');
      hasError = true;
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setTitleError(`Title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
      hasError = true;
    }

    if (!trimmedContent) {
      setContentError('Please provide a description for this topic.');
      hasError = true;
    }

    if (hasError) return;

    const result = await dispatch(
      createTopicThunk({
        title: trimmedTitle,
        content: trimmedContent,
        parent_topic_id: parentTopicId || null,
      }),
    );

    if (createTopicThunk.fulfilled.match(result)) {
      dispatch(
        showToast({
          message: parentTopicId
            ? `Subtopic "${result.payload.topic.title}" created.`
            : `Topic "${result.payload.topic.title}" created.`,
          type: 'success',
        }),
      );
      onCreated?.(result.payload.topic);
      onClose();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-topic-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-[540px] overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-default)] px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="5" r="3" />
                <circle cx="5" cy="19" r="3" />
                <circle cx="19" cy="19" r="3" />
                <line x1="12" y1="8" x2="5" y2="16" />
                <line x1="12" y1="8" x2="19" y2="16" />
              </svg>
            </span>
            <div>
              <h2
                id="create-topic-modal-title"
                className="text-lg font-extrabold tracking-[-0.02em] text-[var(--text-primary)]"
              >
                {selectedParent ? 'Create Subtopic' : 'Create Topic'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Add a root knowledge topic or nest it under an existing parent.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:opacity-50"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col gap-5 px-6 py-5">
            {createError && (
              <div
                role="alert"
                className="rounded-xl border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] px-4 py-3 text-sm text-[var(--status-error)]"
              >
                <p className="font-semibold">{createError}</p>
                {createFieldErrors.length > 1 && (
                  <ul className="mt-1 list-disc pl-4 text-xs">
                    {createFieldErrors.map((msg) => (
                      <li key={msg}>{msg}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="topic-title"
                  className="text-sm font-semibold text-[var(--text-primary)]"
                >
                  Topic Title
                </label>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {title.length} / {MAX_TITLE_LENGTH}
                </span>
              </div>
              <input
                ref={titleInputRef}
                id="topic-title"
                name="title"
                type="text"
                maxLength={MAX_TITLE_LENGTH}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) setTitleError('');
                }}
                placeholder="e.g. Distributed Caching"
                className={`h-11 w-full rounded-[10px] border bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:shadow-[var(--focus-ring)] ${
                  titleError
                    ? 'border-[var(--status-error)]'
                    : 'border-[var(--border-default)] focus:border-[var(--accent-primary)]'
                }`}
              />
              {titleError && <span className="text-xs text-[var(--status-error)]">{titleError}</span>}
            </div>

            {/* Parent Topic */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="topic-parent"
                  className="text-sm font-semibold text-[var(--text-primary)]"
                >
                  Parent Topic
                </label>
                <span className="text-xs text-[var(--text-muted)]">
                  {lockedParent ? 'Pre-selected' : 'Optional'}
                </span>
              </div>

              {lockedParent ? (
                <div className="flex h-11 items-center justify-between rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3.5 text-sm text-[var(--text-primary)]">
                  <span className="truncate font-medium">{lockedParent.title}</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">Parent</span>
                </div>
              ) : (
                <select
                  id="topic-parent"
                  name="parent_topic_id"
                  value={parentTopicId}
                  onChange={(e) => setParentTopicId(e.target.value)}
                  className="h-11 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
                >
                  <option value="">None (Create as Root Topic)</option>
                  {ownedParentTopics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.title}
                    </option>
                  ))}
                </select>
              )}

              {!lockedParent && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  Only topics where you are the root owner can accept new subtopics.
                </p>
              )}

              {/* Live Path Preview */}
              <div className="flex items-center gap-2 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2.5 font-mono text-xs text-[var(--text-secondary)]">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 text-[var(--text-muted)]"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
                <span className="truncate">
                  {selectedParent ? `Root / ${selectedParent.title} / ` : 'Root / '}
                  <strong className="font-semibold text-[var(--accent-text)]">
                    {title.trim() || 'New Topic'}
                  </strong>
                </span>
              </div>
            </div>

            {/* Description / Content */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="topic-content"
                className="text-sm font-semibold text-[var(--text-primary)]"
              >
                Description
              </label>
              <textarea
                id="topic-content"
                name="content"
                rows={4}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (contentError) setContentError('');
                }}
                placeholder="Describe what blogs and guides belong in this topic..."
                className={`w-full resize-y rounded-[10px] border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:shadow-[var(--focus-ring)] ${
                  contentError
                    ? 'border-[var(--status-error)]'
                    : 'border-[var(--border-default)] focus:border-[var(--accent-primary)]'
                }`}
              />
              {contentError && (
                <span className="text-xs text-[var(--status-error)]">{contentError}</span>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-[var(--border-default)] bg-[var(--bg-subtle)] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="cursor-pointer rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-blue)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Creating...' : selectedParent ? 'Create Subtopic' : 'Create Topic'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
