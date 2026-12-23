import type { ChangeEvent } from 'react';
import {
  GRID_PRESETS,
  createEmptyGridItem,
  getUniqueGridIndices,
  type ContentBlockDraft,
  type GridItemDraft,
  type MediaDraftData,
} from './pipeline.types';

interface ContentBlockEditorProps {
  block: ContentBlockDraft;
  index: number;
  total: number;
  disabled?: boolean;
  onChange: (updated: ContentBlockDraft) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
}

const TYPE_META: Record<ContentBlockDraft['type'], { label: string; badgeClass: string }> = {
  plain: {
    label: 'Plain Text',
    badgeClass: 'border-[var(--border-default)] bg-[var(--bg-muted)] text-[var(--text-secondary)]',
  },
  media: {
    label: 'Media',
    badgeClass: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]',
  },
  table: {
    label: 'Table',
    badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  grid: {
    label: 'Grid Layout',
    badgeClass: 'border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
};

function MediaFieldEditor({
  media,
  inputId,
  disabled,
  onChange,
}: {
  media: MediaDraftData;
  inputId: string;
  disabled?: boolean;
  onChange: (next: MediaDraftData) => void;
}) {
  function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (media.previewUrl) {
      URL.revokeObjectURL(media.previewUrl);
    }
    const nextMediaType = file.type.startsWith('video/') ? 'video' : 'image';
    onChange({
      ...media,
      mediaType: nextMediaType,
      file,
      previewUrl: URL.createObjectURL(file),
      uploadedAsset: null,
    });
  }

  function handleClearFile() {
    if (media.previewUrl) {
      URL.revokeObjectURL(media.previewUrl);
    }
    onChange({
      ...media,
      file: null,
      previewUrl: null,
      uploadedAsset: null,
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[var(--border-default)] bg-[var(--bg-muted)] p-0.5">
          {(['image', 'video'] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              disabled={disabled}
              onClick={() => onChange({ ...media, mediaType: kind })}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-all ${
                media.mediaType === kind
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {kind}
            </button>
          ))}
        </div>

        {media.uploadedAsset ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            Uploaded · {media.uploadedAsset.format}
          </span>
        ) : media.file ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-text)]">
            Queued for Cloudinary
          </span>
        ) : null}
      </div>

      {/* File Drop / Preview */}
      {media.previewUrl || media.uploadedAsset?.url ? (
        <div className="relative overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]">
          {media.mediaType === 'video' ? (
            <video
              src={media.previewUrl ?? media.uploadedAsset?.url}
              controls
              className="max-h-56 w-full object-contain bg-black"
            />
          ) : (
            <img
              src={media.previewUrl ?? media.uploadedAsset?.url}
              alt={media.caption || 'Selected media preview'}
              className="max-h-56 w-full object-contain"
            />
          )}
          <div className="flex items-center justify-between gap-2 border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
            <span className="truncate font-mono text-[var(--text-secondary)]">
              {media.file
                ? `${media.file.name} (${Math.round(media.file.size / 1024)} KB)`
                : media.uploadedAsset?.public_id}
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={handleClearFile}
              className="cursor-pointer font-semibold text-[var(--status-error)] hover:underline"
            >
              Replace
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-6 text-center transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]/40"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mb-2 text-[var(--accent-primary)]"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Click to select {media.mediaType === 'video' ? 'a video' : 'an image'}
          </span>
          <span className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
            Signed via POST /media and uploaded to Cloudinary on submit
          </span>
          <input
            id={inputId}
            type="file"
            accept={media.mediaType === 'video' ? 'video/*' : 'image/*'}
            disabled={disabled}
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>
      )}

      {/* Caption */}
      <input
        type="text"
        value={media.caption}
        disabled={disabled}
        onChange={(e) => onChange({ ...media, caption: e.target.value })}
        placeholder="Media caption (required)..."
        className="h-9 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
      />
    </div>
  );
}

export function ContentBlockEditor({
  block,
  index,
  total,
  disabled = false,
  onChange,
  onMoveUp,
  onMoveDown,
  onDelete,
}: ContentBlockEditorProps) {
  const meta = TYPE_META[block.type];

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 transition-colors hover:border-[var(--border-strong)]">
      {/* Block Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
            #{index + 1}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={disabled || index === 0}
            onClick={onMoveUp}
            title="Move block up"
            aria-label="Move block up"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={disabled || index === total - 1}
            onClick={onMoveDown}
            title="Move block down"
            aria-label="Move block down"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            ↓
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onDelete}
            title="Remove block"
            aria-label="Remove block"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error)] disabled:opacity-35"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Block Body */}
      {block.type === 'plain' && (
        <textarea
          rows={4}
          value={block.content}
          disabled={disabled}
          onChange={(e) => onChange({ ...block, content: e.target.value })}
          placeholder="Write paragraph content for this section..."
          className="w-full resize-y rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none focus:shadow-[var(--focus-ring)]"
        />
      )}

      {block.type === 'media' && (
        <MediaFieldEditor
          media={block.media}
          inputId={`media-file-${block.localId}`}
          disabled={disabled}
          onChange={(nextMedia) => onChange({ ...block, media: nextMedia })}
        />
      )}

      {block.type === 'table' && (
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--bg-subtle)]">
                  {block.headers.map((header, colIdx) => (
                    <th
                      key={colIdx}
                      className="border-b border-r border-[var(--border-default)] p-1.5 last:border-r-0"
                    >
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={header}
                          disabled={disabled}
                          onChange={(e) => {
                            const nextHeaders = [...block.headers];
                            nextHeaders[colIdx] = e.target.value;
                            onChange({ ...block, headers: nextHeaders });
                          }}
                          placeholder={`Header ${colIdx + 1}`}
                          className="h-7 w-full min-w-[100px] rounded bg-[var(--bg-surface)] px-2 font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
                        />
                        {block.headers.length > 1 && (
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                              const nextHeaders = block.headers.filter((_, i) => i !== colIdx);
                              const nextRows = block.rows.map((r) =>
                                r.filter((_, i) => i !== colIdx),
                              );
                              onChange({ ...block, headers: nextHeaders, rows: nextRows });
                            }}
                            title="Remove column"
                            className="cursor-pointer px-1 text-[10px] text-[var(--text-muted)] hover:text-[var(--status-error)]"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="w-8 border-b border-[var(--border-default)]" />
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="border-b border-[var(--border-default)] last:border-b-0">
                    {row.map((cell, colIdx) => (
                      <td
                        key={colIdx}
                        className="border-r border-[var(--border-default)] p-1.5 last:border-r-0"
                      >
                        <input
                          type="text"
                          value={cell}
                          disabled={disabled}
                          onChange={(e) => {
                            const nextRows = block.rows.map((r, rI) =>
                              rI === rowIdx
                                ? r.map((c, cI) => (cI === colIdx ? e.target.value : c))
                                : r,
                            );
                            onChange({ ...block, rows: nextRows });
                          }}
                          placeholder="Cell value"
                          className="h-7 w-full min-w-[100px] rounded bg-[var(--bg-surface)] px-2 text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
                        />
                      </td>
                    ))}
                    <td className="p-1 text-center">
                      {block.rows.length > 1 && (
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() =>
                            onChange({
                              ...block,
                              rows: block.rows.filter((_, i) => i !== rowIdx),
                            })
                          }
                          title="Remove row"
                          className="cursor-pointer text-[10px] text-[var(--text-muted)] hover:text-[var(--status-error)]"
                        >
                          ✕
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...block,
                  rows: [...block.rows, block.headers.map(() => '')],
                })
              }
              className="cursor-pointer rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            >
              + Add Row
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() =>
                onChange({
                  ...block,
                  headers: [...block.headers, `Column ${block.headers.length + 1}`],
                  rows: block.rows.map((r) => [...r, '']),
                })
              }
              className="cursor-pointer rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            >
              + Add Column
            </button>
          </div>
        </div>
      )}

      {block.type === 'grid' && (
        <div className="flex flex-col gap-3.5">
          {/* Grid Preset Picker */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GRID_PRESETS.map((preset) => {
              const active = block.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    const indices = getUniqueGridIndices(preset.grid);
                    const nextItems: GridItemDraft[] = indices.map((slotIdx) => {
                      const existing = block.items.find((it) => it.index === slotIdx);
                      return existing ?? createEmptyGridItem(slotIdx);
                    });
                    onChange({
                      ...block,
                      presetId: preset.id,
                      grid: preset.grid.map((r) => [...r]),
                      items: nextItems,
                    });
                  }}
                  className={`flex cursor-pointer flex-col items-start rounded-lg border p-2 text-left transition-all ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    {preset.label}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {JSON.stringify(preset.grid)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Grid Slot Editors */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {block.items.map((item) => (
              <div
                key={item.localId}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[var(--text-primary)]">
                    Slot {item.index + 1}
                  </span>
                  <div className="inline-flex rounded-md border border-[var(--border-default)] bg-[var(--bg-muted)] p-0.5">
                    {(['plain', 'media'] as const).map((slotType) => (
                      <button
                        key={slotType}
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          onChange({
                            ...block,
                            items: block.items.map((it) =>
                              it.localId === item.localId ? { ...it, type: slotType } : it,
                            ),
                          })
                        }
                        className={`cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold capitalize ${
                          item.type === slotType
                            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {slotType}
                      </button>
                    ))}
                  </div>
                </div>

                {item.type === 'plain' ? (
                  <textarea
                    rows={3}
                    value={item.plainContent}
                    disabled={disabled}
                    onChange={(e) =>
                      onChange({
                        ...block,
                        items: block.items.map((it) =>
                          it.localId === item.localId
                            ? { ...it, plainContent: e.target.value }
                            : it,
                        ),
                      })
                    }
                    placeholder={`Slot ${item.index + 1} text...`}
                    className="w-full resize-y rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                ) : (
                  <MediaFieldEditor
                    media={item.media}
                    inputId={`grid-media-${item.localId}`}
                    disabled={disabled}
                    onChange={(nextMedia) =>
                      onChange({
                        ...block,
                        items: block.items.map((it) =>
                          it.localId === item.localId ? { ...it, media: nextMedia } : it,
                        ),
                      })
                    }
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
