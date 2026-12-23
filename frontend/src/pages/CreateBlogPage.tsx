import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { BlogStatus } from '../api/blogs.api';
import {
  signMediaBatchApi,
  uploadFileToCloudinary,
  type CreateAssetInput,
} from '../api/media.api';
import { SectionBuilderCard } from '../components/blogs/pipeline/SectionBuilderCard';
import {
  collectPendingMediaUploads,
  countPipelineStats,
  createEmptySection,
  serializePipelineSections,
  validatePipelineSections,
  type SectionDraft,
} from '../components/blogs/pipeline/pipeline.types';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { clearCreateBlogError, createBlogPipelineThunk } from '../store/slices/blogsSlice';
import { fetchTopicsThunk } from '../store/slices/topicsSlice';
import { showToast } from '../store/slices/uiSlice';

const SIGN_BATCH_LIMIT = 20;

interface OutlineItem {
  localId: string;
  number: string;
  title: string;
  depth: number;
  blockCount: number;
}

function buildOutline(sections: SectionDraft[], prefix = '', depth = 0): OutlineItem[] {
  const result: OutlineItem[] = [];
  sections.forEach((sec, idx) => {
    const num = prefix ? `${prefix}.${idx + 1}` : `${idx + 1}`;
    result.push({
      localId: sec.localId,
      number: num,
      title: sec.title.trim() || 'Untitled section',
      depth,
      blockCount: sec.contents.length,
    });
    if (sec.subsections.length > 0) {
      result.push(...buildOutline(sec.subsections, num, depth + 1));
    }
  });
  return result;
}

export function CreateBlogPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, accessToken, user } = useAppSelector((state) => state.auth);
  const { items: topics, status: topicsStatus } = useAppSelector((state) => state.topics);
  const { createError, createFieldErrors } = useAppSelector((state) => state.blogs);

  const [title, setTitle] = useState('');
  const [topicId, setTopicId] = useState('');
  const [status, setStatus] = useState<BlogStatus>('published');
  const [content, setContent] = useState('');
  const [sections, setSections] = useState<SectionDraft[]>(() => [
    createEmptySection('Introduction'),
  ]);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitStage, setSubmitStage] = useState<string | null>(null);
  const [uploadedAssetsCache, setUploadedAssetsCache] = useState<Record<string, CreateAssetInput>>(
    {},
  );
  const [showJsonPreview, setShowJsonPreview] = useState(false);

  const isBusy = submitStage !== null;

  useEffect(() => {
    document.title = 'New Blog Pipeline — Dino Blogs';
    dispatch(clearCreateBlogError());
    return () => {
      dispatch(clearCreateBlogError());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (topics.length === 0 && topicsStatus === 'idle') {
      void dispatch(fetchTopicsThunk({ page: 1, limit: 50 }));
    }
  }, [dispatch, isAuthenticated, topics.length, topicsStatus]);

  const ownedTopics = useMemo(() => {
    if (!user) return [];
    return topics.filter((t) => t.user_id === user.id);
  }, [topics, user]);

  const effectiveTopicId = topicId || ownedTopics[0]?.id || '';

  const outline = useMemo(() => buildOutline(sections), [sections]);
  const stats = useMemo(() => countPipelineStats(content, sections), [content, sections]);
  const estimatedMinutes = Math.max(1, Math.ceil(stats.totalWords / 200));

  function handleUpdateSection(localId: string, updated: SectionDraft) {
    setSections((prev) => prev.map((s) => (s.localId === localId ? updated : s)));
  }

  function handleMoveSection(fromIdx: number, toIdx: number) {
    if (toIdx < 0 || toIdx >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }

  function handleDeleteSection(localId: string) {
    setSections((prev) => prev.filter((s) => s.localId !== localId));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidationError(null);
    dispatch(clearCreateBlogError());

    if (!accessToken) {
      setValidationError('Your session has expired. Please sign in again.');
      return;
    }

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setValidationError('Blog title is required.');
      return;
    }
    if (trimmedTitle.length > 255) {
      setValidationError('Blog title must be at most 255 characters.');
      return;
    }
    if (!effectiveTopicId) {
      setValidationError('Please select one of your root topics.');
      return;
    }
    if (!trimmedContent) {
      setValidationError('Blog overview / root content is required.');
      return;
    }

    const sectionErr = validatePipelineSections(sections);
    if (sectionErr) {
      setValidationError(sectionErr);
      return;
    }

    try {
      const pendingMedia = collectPendingMediaUploads(sections).filter(
        (entry) => !uploadedAssetsCache[entry.clientId],
      );

      const resolvedAssets: Record<string, CreateAssetInput> = { ...uploadedAssetsCache };

      if (pendingMedia.length > 0) {
        setSubmitStage(`Signing ${pendingMedia.length} media file(s)...`);

        const signedMap = new Map<string, Awaited<ReturnType<typeof signMediaBatchApi>>['uploads'][number]>();
        for (let i = 0; i < pendingMedia.length; i += SIGN_BATCH_LIMIT) {
          const chunk = pendingMedia.slice(i, i + SIGN_BATCH_LIMIT);
          const { uploads } = await signMediaBatchApi(
            accessToken,
            chunk.map((item) => ({
              clientId: item.clientId,
              resourceType: item.resourceType,
            })),
          );
          for (const signed of uploads) {
            signedMap.set(signed.clientId, signed);
          }
        }

        let uploadedCount = 0;
        for (const item of pendingMedia) {
          uploadedCount += 1;
          setSubmitStage(`Uploading media (${uploadedCount}/${pendingMedia.length})...`);
          const signed = signedMap.get(item.clientId);
          if (!signed) {
            throw new Error(`Missing signed upload params for "${item.file.name}".`);
          }
          const asset = await uploadFileToCloudinary(item.file, signed);
          resolvedAssets[item.clientId] = asset;
        }

        setUploadedAssetsCache(resolvedAssets);
      }

      setSubmitStage(status === 'draft' ? 'Saving draft pipeline...' : 'Publishing blog pipeline...');

      const serializedSections = serializePipelineSections(sections, resolvedAssets);

      const result = await dispatch(
        createBlogPipelineThunk({
          blog: {
            title: trimmedTitle,
            content: trimmedContent,
            topic_id: effectiveTopicId,
            status,
          },
          sections: serializedSections,
        }),
      );

      if (createBlogPipelineThunk.fulfilled.match(result)) {
        dispatch(
          showToast({
            message:
              status === 'draft'
                ? 'Blog draft pipeline saved!'
                : 'Blog published with all sections!',
            type: 'success',
          }),
        );
        navigate(`/blogs/${result.payload.id}`);
      } else {
        dispatch(
          showToast({
            message: result.payload?.message ?? 'Failed to publish blog pipeline.',
            type: 'error',
          }),
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to upload media or publish blog.';
      setValidationError(message);
      dispatch(showToast({ message, type: 'error' }));
    } finally {
      setSubmitStage(null);
    }
  }

  if (!isAuthenticated) {
    return (
      <AppLayout>
        <section className="mx-auto flex max-w-[540px] flex-col items-center rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <h1 className="mb-2 text-2xl font-extrabold tracking-[-0.02em]">
            Sign in to write a blog
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-[var(--text-secondary)]">
            Publishing via the structured blog pipeline requires an authenticated writer account.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="rounded-[10px] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)]"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-[10px] border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              Create Account
            </Link>
          </div>
        </section>
      </AppLayout>
    );
  }

  const combinedError = validationError ?? createError;

  return (
    <AppLayout>
      {/* Top Breadcrumb + Page Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            to="/blogs"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
          >
            ← Back to Blogs
          </Link>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
            POST /blogs/pipeline
          </p>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[var(--text-primary)]">
            Structured Blog Editor
          </h1>
        </div>
      </div>

      {combinedError && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] px-5 py-3.5 text-sm text-[var(--status-error)]"
        >
          <p className="font-semibold">{combinedError}</p>
          {createFieldErrors.length > 1 && (
            <ul className="mt-1.5 list-disc pl-5 text-xs">
              {createFieldErrors.slice(0, 5).map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_310px]">
          {/* Left Main Editor Column */}
          <div className="flex min-w-0 flex-col gap-6">
            {/* Blog Metadata Card */}
            <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold tracking-[-0.015em] text-[var(--text-primary)]">
                  1. Blog Metadata
                </h2>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  blog.*
                </span>
              </div>

              <div className="flex flex-col gap-4">
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="pipeline-title"
                    className="text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Title
                  </label>
                  <input
                    id="pipeline-title"
                    type="text"
                    maxLength={255}
                    value={title}
                    disabled={isBusy}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="e.g. Designing Token Rotation with Refresh Families"
                    className="h-11 w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
                  />
                </div>

                {/* Root Topic + Status */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="pipeline-topic"
                      className="text-sm font-semibold text-[var(--text-primary)]"
                    >
                      Root Topic
                    </label>
                    {ownedTopics.length > 0 ? (
                      <select
                        id="pipeline-topic"
                        value={effectiveTopicId}
                        disabled={isBusy}
                        onChange={(e) => setTopicId(e.target.value)}
                        className="h-11 w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
                      >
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
                          className="font-semibold text-[var(--accent-primary)] underline"
                        >
                          Create one in Topics
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">Status</span>
                    <div className="grid h-11 grid-cols-2 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-muted)] p-1">
                      {(['published', 'draft'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={isBusy}
                          onClick={() => setStatus(opt)}
                          className={`cursor-pointer rounded-[7px] text-xs font-semibold capitalize transition-all ${
                            status === opt
                              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Root Content / Summary */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="pipeline-content"
                    className="text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Overview / Root Content
                  </label>
                  <textarea
                    id="pipeline-content"
                    rows={4}
                    value={content}
                    disabled={isBusy}
                    onChange={(e) => {
                      setContent(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="Write the main summary or introduction shown on blog cards and at the top of the article..."
                    className="w-full resize-y rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
                  />
                </div>
              </div>
            </section>

            {/* Sections & Nested Subsections Builder */}
            <section className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold tracking-[-0.015em] text-[var(--text-primary)]">
                    2. Sections & Content Blocks
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Build nested sections with plain text, Cloudinary media, tables, and multi-column
                    grids.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setSections((prev) => [...prev, createEmptySection()])}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white disabled:opacity-50"
                >
                  + Add Section
                </button>
              </div>

              {sections.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-10 text-center">
                  <p className="mb-3 text-sm text-[var(--text-secondary)]">
                    No sections added yet. You can publish with only root content or add structured
                    sections.
                  </p>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setSections([createEmptySection('Introduction')])}
                    className="cursor-pointer rounded-[10px] bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                  >
                    + Add First Section
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {sections.map((section, idx) => (
                    <SectionBuilderCard
                      key={section.localId}
                      section={section}
                      index={idx}
                      total={sections.length}
                      sectionNumber={String(idx + 1)}
                      disabled={isBusy}
                      onChange={(updated) => handleUpdateSection(section.localId, updated)}
                      onMoveUp={() => handleMoveSection(idx, idx - 1)}
                      onMoveDown={() => handleMoveSection(idx, idx + 1)}
                      onDelete={() => handleDeleteSection(section.localId)}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Sticky Sidebar: Outline, Stats & Publish CTA */}
          <aside className="sticky top-24 flex flex-col gap-4">
            {/* Publish Box */}
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <div className="mb-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2.5">
                  <span className="block font-mono text-[10px] uppercase text-[var(--text-muted)]">
                    Sections
                  </span>
                  <span className="text-lg font-extrabold text-[var(--text-primary)]">
                    {stats.totalSections}
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2.5">
                  <span className="block font-mono text-[10px] uppercase text-[var(--text-muted)]">
                    Blocks
                  </span>
                  <span className="text-lg font-extrabold text-[var(--text-primary)]">
                    {stats.totalBlocks}
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2.5">
                  <span className="block font-mono text-[10px] uppercase text-[var(--text-muted)]">
                    Media Queue
                  </span>
                  <span className="text-lg font-extrabold text-[var(--accent-primary)]">
                    {stats.pendingMediaCount}
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2.5">
                  <span className="block font-mono text-[10px] uppercase text-[var(--text-muted)]">
                    Read Time
                  </span>
                  <span className="text-lg font-extrabold text-[var(--text-primary)]">
                    ~{estimatedMinutes}m
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy || ownedTopics.length === 0}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-blue)] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {isBusy ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                    <span>{submitStage}</span>
                  </>
                ) : status === 'draft' ? (
                  'Save Draft via Pipeline'
                ) : (
                  'Publish Blog via Pipeline'
                )}
              </button>

              <Link
                to="/blogs"
                className="mt-2.5 inline-flex w-full items-center justify-center rounded-[10px] border border-[var(--border-default)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </Link>
            </div>

            {/* Live Section Outline */}
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Live Section Outline
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {outline.length}
                </span>
              </div>

              {outline.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No sections yet.</p>
              ) : (
                <ul className="flex max-h-64 list-none flex-col gap-1.5 overflow-y-auto">
                  {outline.map((item) => (
                    <li key={item.localId} style={{ paddingLeft: `${item.depth * 12}px` }}>
                      <a
                        href={`#section-${item.localId}`}
                        className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:bg-[var(--bg-muted)]"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
                            {item.number}
                          </span>
                          <span className="truncate font-medium text-[var(--text-primary)]">
                            {item.title}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                          {item.blockCount}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Optional Pipeline Payload Inspector */}
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-4">
              <button
                type="button"
                onClick={() => setShowJsonPreview((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <span className="font-mono">Inspect Payload Structure</span>
                <span>{showJsonPreview ? '▾' : '▸'}</span>
              </button>
              {showJsonPreview && (
                <pre className="mt-3 max-h-56 overflow-auto rounded-lg bg-obsidian-950 p-3 font-mono text-[10px] leading-relaxed text-blue-200">
                  {JSON.stringify(
                    {
                      blog: {
                        title: title.trim() || '(empty)',
                        topic_id: effectiveTopicId || '(none)',
                        status,
                        content: content.trim().slice(0, 60) || '(empty)',
                      },
                      sections: outline.map((o) => `${o.number} ${o.title} (${o.blockCount} blocks)`),
                    },
                    null,
                    2,
                  )}
                </pre>
              )}
            </div>
          </aside>
        </div>
      </form>
    </AppLayout>
  );
}
