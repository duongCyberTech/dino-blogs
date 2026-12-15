import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Blog, BlogStatus } from '../../api/blogs.api';
import type { Topic } from '../../api/topics.api';
import { estimateReadTime } from '../../mocks/blogs.mock';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  clearCreateBlogError,
  createBlogThunk,
  updateBlogMock,
} from '../../store/slices/blogsSlice';
import { showToast } from '../../store/slices/uiSlice';

interface CreateBlogModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownedTopics: Topic[];
  editingBlog?: Blog | null;
  onSaved?: (blog: Blog) => void;
}

interface FormErrors {
  title?: string;
  topicId?: string;
  content?: string;
}

export function CreateBlogModal(props: CreateBlogModalProps) {
  if (!props.isOpen) return null;
  return (
    <CreateBlogModalContent
      key={props.editingBlog?.id ?? 'create-blog'}
      {...props}
    />
  );
}

function CreateBlogModalContent({
  onClose,
  ownedTopics,
  editingBlog = null,
  onSaved,
}: CreateBlogModalProps) {
  const dispatch = useAppDispatch();
  const { createStatus, createError } = useAppSelector((state) => state.blogs);
  const isSubmitting = createStatus === 'loading';
  const isEditing = Boolean(editingBlog);

  const [title, setTitle] = useState(editingBlog?.title ?? '');
  const [topicId, setTopicId] = useState(editingBlog?.topic_id ?? ownedTopics[0]?.id ?? '');
  const [status, setStatus] = useState<BlogStatus>(editingBlog?.status ?? 'published');
  const [content, setContent] = useState(editingBlog?.content ?? '');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    dispatch(clearCreateBlogError());
  }, [dispatch]);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  function validate(): boolean {
    const next: FormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      next.title = 'Title is required.';
    } else if (trimmedTitle.length > 255) {
      next.title = 'Title must be at most 255 characters.';
    }

    if (!isEditing && !topicId) {
      next.topicId = 'Please select one of your root topics.';
    }

    if (!trimmedContent) {
      next.content = 'Content is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validate()) return;

    if (editingBlog) {
      const changes = {
        title: title.trim(),
        content: content.trim(),
        topic_id: topicId || editingBlog.topic_id,
        status,
      };
      dispatch(updateBlogMock({ id: editingBlog.id, changes }));
      dispatch(
        showToast({
          message: 'Blog updated locally (mock — PATCH /blogs/:id pending).',
          type: 'success',
        }),
      );
      onSaved?.({ ...editingBlog, ...changes });
      onClose();
      return;
    }

    const result = await dispatch(
      createBlogThunk({
        title: title.trim(),
        content: content.trim(),
        topic_id: topicId,
        status,
      }),
    );

    if (createBlogThunk.fulfilled.match(result)) {
      dispatch(
        showToast({
          message:
            status === 'draft'
              ? 'Draft saved (visible under Drafts tab).'
              : 'Blog published successfully!',
          type: 'success',
        }),
      );
      onSaved?.(result.payload);
      onClose();
    } else {
      dispatch(
        showToast({
          message: result.payload?.message ?? 'Failed to publish blog.',
          type: 'error',
        }),
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="blog-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-[640px] overflow-y-auto rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-lg)]">
        {/* Header */}
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-text)]">
                {isEditing ? 'Edit Blog' : 'New Blog'}
              </span>
              {isEditing && (
                <span className="rounded-full border border-amber-500/35 bg-amber-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                  Mock Update
                </span>
              )}
            </div>
            <h2
              id="blog-modal-title"
              className="text-xl font-extrabold tracking-[-0.02em] text-[var(--text-primary)]"
            >
              {isEditing ? 'Update your blog post' : 'Write a structured blog'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {createError && (
          <div
            role="alert"
            className="mb-4 rounded-[10px] border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] px-3.5 py-2.5 text-sm text-[var(--status-error)]"
          >
            {createError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="blog-title" className="text-sm font-semibold text-[var(--text-primary)]">
              Title
            </label>
            <input
              id="blog-title"
              type="text"
              maxLength={255}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g. Zero-Downtime PostgreSQL Migrations in Production"
              disabled={isSubmitting}
              className={`h-11 w-full rounded-[10px] border bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                errors.title
                  ? 'border-[var(--status-error)]'
                  : 'border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring)]'
              }`}
            />
            {errors.title && (
              <span className="text-xs text-[var(--status-error)]">{errors.title}</span>
            )}
          </div>

          {/* Topic & Status Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="blog-topic"
                className="text-sm font-semibold text-[var(--text-primary)]"
              >
                Root Topic
              </label>
              {ownedTopics.length > 0 ? (
                <select
                  id="blog-topic"
                  value={topicId}
                  onChange={(e) => {
                    setTopicId(e.target.value);
                    if (errors.topicId) setErrors((prev) => ({ ...prev, topicId: undefined }));
                  }}
                  disabled={isSubmitting}
                  className={`h-11 w-full rounded-[10px] border bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:outline-none ${
                    errors.topicId
                      ? 'border-[var(--status-error)]'
                      : 'border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring)]'
                  }`}
                >
                  <option value="">Select a topic...</option>
                  {ownedTopics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.title}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="rounded-[10px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
                  You need a root topic first.{' '}
                  <Link
                    to="/topics"
                    onClick={onClose}
                    className="font-semibold text-[var(--accent-primary)] underline"
                  >
                    Create one in Topics
                  </Link>
                </div>
              )}
              {errors.topicId && (
                <span className="text-xs text-[var(--status-error)]">{errors.topicId}</span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-[var(--text-primary)]">Status</span>
              <div className="grid h-11 grid-cols-2 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-muted)] p-1">
                {(['published', 'draft'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setStatus(option)}
                    className={`cursor-pointer rounded-[7px] text-xs font-semibold capitalize transition-all ${
                      status === option
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="blog-content"
                className="text-sm font-semibold text-[var(--text-primary)]"
              >
                Content
              </label>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {wordCount} words · {estimateReadTime(content)}
              </span>
            </div>
            <textarea
              id="blog-content"
              rows={8}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content) setErrors((prev) => ({ ...prev, content: undefined }));
              }}
              placeholder="Write your guide here... Tip: use ## Headings to preview the section outline."
              disabled={isSubmitting}
              className={`w-full resize-y rounded-[10px] border bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none ${
                errors.content
                  ? 'border-[var(--status-error)]'
                  : 'border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring)]'
              }`}
            />
            {errors.content && (
              <span className="text-xs text-[var(--status-error)]">{errors.content}</span>
            )}
          </div>

          {/* Footer Actions */}
          <div className="mt-2 flex items-center justify-end gap-2.5 border-t border-[var(--border-default)] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="cursor-pointer rounded-[10px] border border-[var(--border-strong)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || (!isEditing && ownedTopics.length === 0)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--accent-primary)] px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-blue)] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {isSubmitting ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                  Saving...
                </>
              ) : isEditing ? (
                'Save Changes'
              ) : status === 'draft' ? (
                'Save Draft'
              ) : (
                'Publish Blog'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
