import type {
  ContentType,
  CreateNestedContentInput,
  CreateNestedSectionWithContentInput,
  GridItemInput,
} from '../../../api/blogs.api';
import type { CloudinaryResourceType, CreateAssetInput } from '../../../api/media.api';

export interface MediaDraftData {
  mediaType: CloudinaryResourceType;
  caption: string;
  file: File | null;
  previewUrl: string | null;
  uploadedAsset: CreateAssetInput | null;
}

export interface GridItemDraft {
  localId: string;
  index: number;
  type: 'plain' | 'media';
  plainContent: string;
  media: MediaDraftData;
}

export interface PlainBlockDraft {
  localId: string;
  type: 'plain';
  content: string;
}

export interface MediaBlockDraft {
  localId: string;
  type: 'media';
  media: MediaDraftData;
}

export interface TableBlockDraft {
  localId: string;
  type: 'table';
  headers: string[];
  rows: string[][];
}

export interface GridBlockDraft {
  localId: string;
  type: 'grid';
  presetId: string;
  grid: number[][];
  items: GridItemDraft[];
}

export type ContentBlockDraft =
  | PlainBlockDraft
  | MediaBlockDraft
  | TableBlockDraft
  | GridBlockDraft;

export interface SectionDraft {
  localId: string;
  title: string;
  contents: ContentBlockDraft[];
  subsections: SectionDraft[];
}

export interface GridPreset {
  id: string;
  label: string;
  description: string;
  grid: number[][];
}

export const GRID_PRESETS: GridPreset[] = [
  {
    id: '2-col',
    label: '2 Columns',
    description: 'Side-by-side layout',
    grid: [[0, 1]],
  },
  {
    id: '3-col',
    label: '3 Columns',
    description: 'Three equal cards',
    grid: [[0, 1, 2]],
  },
  {
    id: '2x2',
    label: '2 × 2 Grid',
    description: 'Four balanced cells',
    grid: [
      [0, 1],
      [2, 3],
    ],
  },
  {
    id: 'split-right',
    label: 'Feature + Stack',
    description: 'Tall left cell + 2 stacked right',
    grid: [
      [0, 1],
      [0, 2],
    ],
  },
];

let uidCounter = 0;
export function createLocalId(prefix = 'node'): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

export function createEmptyMediaData(mediaType: CloudinaryResourceType = 'image'): MediaDraftData {
  return {
    mediaType,
    caption: '',
    file: null,
    previewUrl: null,
    uploadedAsset: null,
  };
}

export function getUniqueGridIndices(grid: number[][]): number[] {
  const seen = new Set<number>();
  for (const row of grid) {
    for (const idx of row) {
      seen.add(idx);
    }
  }
  return Array.from(seen).sort((a, b) => a - b);
}

export function createEmptyGridItem(index: number): GridItemDraft {
  return {
    localId: createLocalId('grid-item'),
    index,
    type: 'plain',
    plainContent: '',
    media: createEmptyMediaData('image'),
  };
}

export function createEmptyContentBlock(type: ContentType): ContentBlockDraft {
  switch (type) {
    case 'plain':
      return {
        localId: createLocalId('plain'),
        type: 'plain',
        content: '',
      };
    case 'media':
      return {
        localId: createLocalId('media'),
        type: 'media',
        media: createEmptyMediaData('image'),
      };
    case 'table':
      return {
        localId: createLocalId('table'),
        type: 'table',
        headers: ['Column 1', 'Column 2'],
        rows: [['', '']],
      };
    case 'grid': {
      const preset = GRID_PRESETS[0];
      const indices = getUniqueGridIndices(preset.grid);
      return {
        localId: createLocalId('grid'),
        type: 'grid',
        presetId: preset.id,
        grid: preset.grid.map((row) => [...row]),
        items: indices.map((idx) => createEmptyGridItem(idx)),
      };
    }
  }
}

export function createEmptySection(title = ''): SectionDraft {
  return {
    localId: createLocalId('sec'),
    title,
    contents: [createEmptyContentBlock('plain')],
    subsections: [],
  };
}

export interface PendingMediaEntry {
  clientId: string;
  resourceType: CloudinaryResourceType;
  file: File;
}

export function collectPendingMediaUploads(sections: SectionDraft[]): PendingMediaEntry[] {
  const entries: PendingMediaEntry[] = [];

  const walk = (nodes: SectionDraft[]) => {
    for (const section of nodes) {
      for (const block of section.contents) {
        if (block.type === 'media' && block.media.file && !block.media.uploadedAsset) {
          entries.push({
            clientId: block.localId,
            resourceType: block.media.mediaType,
            file: block.media.file,
          });
        } else if (block.type === 'grid') {
          for (const item of block.items) {
            if (item.type === 'media' && item.media.file && !item.media.uploadedAsset) {
              entries.push({
                clientId: item.localId,
                resourceType: item.media.mediaType,
                file: item.media.file,
              });
            }
          }
        }
      }
      if (section.subsections.length > 0) {
        walk(section.subsections);
      }
    }
  };

  walk(sections);
  return entries;
}

export function validatePipelineSections(sections: SectionDraft[]): string | null {
  const walk = (nodes: SectionDraft[], pathPrefix: string): string | null => {
    for (let i = 0; i < nodes.length; i += 1) {
      const section = nodes[i];
      const label = section.title.trim() || `${pathPrefix}Section ${i + 1}`;

      if (!section.title.trim()) {
        return `${pathPrefix}Section #${i + 1} is missing a title.`;
      }
      if (section.title.trim().length > 255) {
        return `"${label}" title must be at most 255 characters.`;
      }

      for (let j = 0; j < section.contents.length; j += 1) {
        const block = section.contents[j];
        if (block.type === 'plain') {
          if (!block.content.trim()) {
            return `"${label}" → Plain block #${j + 1} cannot be empty.`;
          }
        } else if (block.type === 'media') {
          if (!block.media.file && !block.media.uploadedAsset) {
            return `"${label}" → Media block #${j + 1} needs an image or video file.`;
          }
          if (!block.media.caption.trim()) {
            return `"${label}" → Media block #${j + 1} requires a caption.`;
          }
        } else if (block.type === 'table') {
          if (block.headers.length === 0 || block.headers.some((h) => !h.trim())) {
            return `"${label}" → Table block #${j + 1} requires non-empty headers.`;
          }
          if (block.rows.length === 0) {
            return `"${label}" → Table block #${j + 1} needs at least one row.`;
          }
        } else if (block.type === 'grid') {
          for (const item of block.items) {
            if (item.type === 'plain' && !item.plainContent.trim()) {
              return `"${label}" → Grid block #${j + 1}, Slot ${item.index + 1} text cannot be empty.`;
            }
            if (item.type === 'media') {
              if (!item.media.file && !item.media.uploadedAsset) {
                return `"${label}" → Grid block #${j + 1}, Slot ${item.index + 1} needs a media file.`;
              }
              if (!item.media.caption.trim()) {
                return `"${label}" → Grid block #${j + 1}, Slot ${item.index + 1} requires a caption.`;
              }
            }
          }
        }
      }

      if (section.subsections.length > 0) {
        const childErr = walk(section.subsections, `${label} / `);
        if (childErr) return childErr;
      }
    }
    return null;
  };

  return walk(sections, '');
}

export function serializePipelineSections(
  sections: SectionDraft[],
  uploadedByClientId: Record<string, CreateAssetInput>,
): CreateNestedSectionWithContentInput[] {
  const serializeMedia = (localId: string, media: MediaDraftData) => {
    const asset = media.uploadedAsset ?? uploadedByClientId[localId];
    if (!asset) {
      throw new Error(`Missing uploaded asset for media block "${localId}".`);
    }
    return {
      type: media.mediaType,
      caption: media.caption.trim(),
      asset: {
        public_id: asset.public_id,
        version: asset.version,
        signature: asset.signature,
        url: asset.url,
        format: asset.format,
        width: asset.width,
        height: asset.height,
        bytes: asset.bytes,
      },
    };
  };

  const serializeBlock = (block: ContentBlockDraft, position: number): CreateNestedContentInput => {
    switch (block.type) {
      case 'plain':
        return {
          position,
          type: 'plain',
          data: { content: block.content.trim() },
        };
      case 'media':
        return {
          position,
          type: 'media',
          data: serializeMedia(block.localId, block.media),
        };
      case 'table':
        return {
          position,
          type: 'table',
          data: {
            headers: block.headers.map((h) => h.trim()),
            rows: block.rows.map((row) => row.map((cell) => cell.trim())),
          },
        };
      case 'grid': {
        const items: GridItemInput[] = block.items.map((item) =>
          item.type === 'plain'
            ? {
                type: 'plain',
                index: item.index,
                data: { content: item.plainContent.trim() },
              }
            : {
                type: 'media',
                index: item.index,
                data: serializeMedia(item.localId, item.media),
              },
        );
        return {
          position,
          type: 'grid',
          data: {
            grid: block.grid,
            items,
          },
        };
      }
    }
  };

  const walk = (nodes: SectionDraft[]): CreateNestedSectionWithContentInput[] =>
    nodes.map((section, idx) => {
      const dto: CreateNestedSectionWithContentInput = {
        title: section.title.trim(),
        position: idx,
      };
      if (section.contents.length > 0) {
        dto.contents = section.contents.map((block, blockIdx) => serializeBlock(block, blockIdx));
      }
      if (section.subsections.length > 0) {
        dto.subsections = walk(section.subsections);
      }
      return dto;
    });

  return walk(sections);
}

export interface PipelineStats {
  totalSections: number;
  totalBlocks: number;
  pendingMediaCount: number;
  totalWords: number;
}

export function countPipelineStats(rootContent: string, sections: SectionDraft[]): PipelineStats {
  let totalSections = 0;
  let totalBlocks = 0;
  let pendingMediaCount = 0;
  let totalWords = rootContent.trim() ? rootContent.trim().split(/\s+/).length : 0;

  const walk = (nodes: SectionDraft[]) => {
    for (const s of nodes) {
      totalSections += 1;
      for (const b of s.contents) {
        totalBlocks += 1;
        if (b.type === 'plain' && b.content.trim()) {
          totalWords += b.content.trim().split(/\s+/).length;
        } else if (b.type === 'media' && b.media.file && !b.media.uploadedAsset) {
          pendingMediaCount += 1;
        } else if (b.type === 'grid') {
          for (const item of b.items) {
            if (item.type === 'plain' && item.plainContent.trim()) {
              totalWords += item.plainContent.trim().split(/\s+/).length;
            } else if (item.type === 'media' && item.media.file && !item.media.uploadedAsset) {
              pendingMediaCount += 1;
            }
          }
        }
      }
      if (s.subsections.length > 0) {
        walk(s.subsections);
      }
    }
  };

  walk(sections);
  return { totalSections, totalBlocks, pendingMediaCount, totalWords };
}
