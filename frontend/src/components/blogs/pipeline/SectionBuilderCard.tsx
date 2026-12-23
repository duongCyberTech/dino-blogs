import { useState } from 'react';
import type { ContentType } from '../../../api/blogs.api';
import { ContentBlockEditor } from './ContentBlockEditor';
import {
  createEmptyContentBlock,
  createEmptySection,
  type ContentBlockDraft,
  type SectionDraft,
} from './pipeline.types';

interface SectionBuilderCardProps {
  section: SectionDraft;
  index: number;
  total: number;
  depth?: number;
  sectionNumber: string;
  disabled?: boolean;
  onChange: (updated: SectionDraft) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
}

const MAX_NESTING_DEPTH = 3;

export function SectionBuilderCard({
  section,
  index,
  total,
  depth = 0,
  sectionNumber,
  disabled = false,
  onChange,
  onMoveUp,
  onMoveDown,
  onDelete,
}: SectionBuilderCardProps) {
  const [collapsed, setCollapsed] = useState(false);

  function handleAddBlock(type: ContentType) {
    onChange({
      ...section,
      contents: [...section.contents, createEmptyContentBlock(type)],
    });
    if (collapsed) setCollapsed(false);
  }

  function handleUpdateBlock(blockId: string, updated: ContentBlockDraft) {
    onChange({
      ...section,
      contents: section.contents.map((b) => (b.localId === blockId ? updated : b)),
    });
  }

  function handleMoveBlock(fromIdx: number, toIdx: number) {
    if (toIdx < 0 || toIdx >= section.contents.length) return;
    const next = [...section.contents];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChange({ ...section, contents: next });
  }

  function handleDeleteBlock(blockId: string) {
    onChange({
      ...section,
      contents: section.contents.filter((b) => b.localId !== blockId),
    });
  }

  function handleAddSubsection() {
    onChange({
      ...section,
      subsections: [...section.subsections, createEmptySection()],
    });
    if (collapsed) setCollapsed(false);
  }

  function handleUpdateSubsection(subId: string, updated: SectionDraft) {
    onChange({
      ...section,
      subsections: section.subsections.map((s) => (s.localId === subId ? updated : s)),
    });
  }

  function handleMoveSubsection(fromIdx: number, toIdx: number) {
    if (toIdx < 0 || toIdx >= section.subsections.length) return;
    const next = [...section.subsections];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChange({ ...section, subsections: next });
  }

  function handleDeleteSubsection(subId: string) {
    onChange({
      ...section,
      subsections: section.subsections.filter((s) => s.localId !== subId),
    });
  }

  return (
    <div
      id={`section-${section.localId}`}
      className={`rounded-2xl border bg-[var(--bg-surface)] transition-colors ${
        depth === 0
          ? 'border-[var(--border-default)]'
          : 'border-[var(--border-default)] border-l-[3px] border-l-[var(--accent-primary)]'
      }`}
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center gap-2.5 border-b border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-3 rounded-t-2xl">
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Expand section' : 'Collapse section'}
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-xs text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
        >
          {collapsed ? '▸' : '▾'}
        </button>

        <span className="inline-flex shrink-0 items-center rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--accent-text)]">
          {sectionNumber}
        </span>

        <input
          type="text"
          maxLength={255}
          value={section.title}
          disabled={disabled}
          onChange={(e) => onChange({ ...section, title: e.target.value })}
          placeholder={depth === 0 ? 'Section title (e.g. Architecture Overview)' : 'Subsection title...'}
          className="h-9 min-w-[180px] flex-1 rounded-lg border border-transparent bg-transparent px-2 text-sm font-bold text-[var(--text-primary)] placeholder:font-normal placeholder:text-[var(--text-muted)] hover:border-[var(--border-default)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-canvas)] focus:outline-none"
        />

        <div className="flex items-center gap-1">
          <span className="mr-1 hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
            {section.contents.length} {section.contents.length === 1 ? 'block' : 'blocks'}
          </span>
          <button
            type="button"
            disabled={disabled || index === 0}
            onClick={onMoveUp}
            title="Move section up"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-xs text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            ↑
          </button>
          <button
            type="button"
            disabled={disabled || index === total - 1}
            onClick={onMoveDown}
            title="Move section down"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-xs text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            ↓
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onDelete}
            title="Delete section"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-xs text-[var(--text-muted)] hover:bg-[var(--status-error-bg)] hover:text-[var(--status-error)] disabled:opacity-35"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Section Body */}
      {!collapsed && (
        <div className="flex flex-col gap-3.5 p-4">
          {section.contents.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--border-default)] py-5 text-center text-xs text-[var(--text-muted)]">
              No content blocks in this section yet. Add one below.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {section.contents.map((block, bIdx) => (
                <ContentBlockEditor
                  key={block.localId}
                  block={block}
                  index={bIdx}
                  total={section.contents.length}
                  disabled={disabled}
                  onChange={(updated) => handleUpdateBlock(block.localId, updated)}
                  onMoveUp={() => handleMoveBlock(bIdx, bIdx - 1)}
                  onMoveDown={() => handleMoveBlock(bIdx, bIdx + 1)}
                  onDelete={() => handleDeleteBlock(block.localId)}
                />
              ))}
            </div>
          )}

          {/* Add Content Block & Subsection Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-default)] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Add block:
              </span>
              {(
                [
                  { type: 'plain', label: '+ Plain' },
                  { type: 'media', label: '+ Media' },
                  { type: 'table', label: '+ Table' },
                  { type: 'grid', label: '+ Grid' },
                ] as const
              ).map((item) => (
                <button
                  key={item.type}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleAddBlock(item.type)}
                  className="cursor-pointer rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)] disabled:opacity-50"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {depth < MAX_NESTING_DEPTH && (
              <button
                type="button"
                disabled={disabled}
                onClick={handleAddSubsection}
                className="cursor-pointer rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white disabled:opacity-50"
              >
                + Add Subsection
              </button>
            )}
          </div>

          {/* Nested Subsections */}
          {section.subsections.length > 0 && (
            <div className="mt-1 flex flex-col gap-3 pl-3 sm:pl-5">
              {section.subsections.map((sub, sIdx) => (
                <SectionBuilderCard
                  key={sub.localId}
                  section={sub}
                  index={sIdx}
                  total={section.subsections.length}
                  depth={depth + 1}
                  sectionNumber={`${sectionNumber}.${sIdx + 1}`}
                  disabled={disabled}
                  onChange={(updated) => handleUpdateSubsection(sub.localId, updated)}
                  onMoveUp={() => handleMoveSubsection(sIdx, sIdx - 1)}
                  onMoveDown={() => handleMoveSubsection(sIdx, sIdx + 1)}
                  onDelete={() => handleDeleteSubsection(sub.localId)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
