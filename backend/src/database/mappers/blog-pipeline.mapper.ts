import { Insertable } from 'kysely';
import { v7 as uuidv7 } from 'uuid';
import { Assets, Contents, SectionTrees, Sections } from '../database.types';
import { CreateNestedSectionWithContentInput } from '../../feature/sections/sections.dto';
import { CreateNestedContentInput, MediaContentInput } from '../../feature/contents/contents.dto';
import { ContentData, GridContent, GridItemType, MediaContent } from '../../feature/contents/contents.types';

export interface FlatBlogRows {
  sections: Insertable<Sections>[];
  trees: Insertable<SectionTrees>[];
  contents: Insertable<Contents>[];
  assets: Insertable<Assets>[];
}

export function flattenBlogTree(
  blog_id: string,
  roots: CreateNestedSectionWithContentInput[]
) {
  const rows: FlatBlogRows = {
    sections: [],
    trees: [],
    contents: [],
    assets: [],
  };

  const toMedia = (m: MediaContentInput, contentId: string): MediaContent => {
    rows.assets.push({
      id: uuidv7(),
      content_id: contentId,
      public_id: m.asset.public_id,
      format: m.asset.format,
      type: m.type,
      url: m.asset.url,
      bytes: m.asset.bytes,
      width: m.asset.width,
      height: m.asset.height
    });

    return {
      public_id: m.asset.public_id,
      type: m.type as MediaContent['type'],
      caption: m.caption
    };
  };

  const toStoredData = (c: CreateNestedContentInput, contentId: string): ContentData => {
    switch (c.type) {
      case 'plain':
      case 'table':
        return c.data;
      case 'media':
        return toMedia(c.data, contentId);
      case 'grid': {
        const grid: GridContent = {
          grids: c.data.grid,
          data: c.data.items.map((item) =>
            item.type === 'media'
              ? { index: item.index, type: GridItemType.MEDIA, content: toMedia(item.data, contentId) }
              : { index: item.index, type: GridItemType.PLAIN, content: item.data },
          ),
        };
        return grid;
      }
    }
  };

  const walk = (nodes: CreateNestedSectionWithContentInput[], ancestors: string[]) => {
    for (const node of nodes) {
      const sectionId = uuidv7();
      rows.sections.push({ id: sectionId, blog_id, title: node.title, position: node.position });

      rows.trees.push({ section_id: sectionId, subsection_id: sectionId, depth: 0 });
      ancestors.forEach((ancestorId, i) =>
        rows.trees.push({ section_id: ancestorId, subsection_id: sectionId, depth: ancestors.length - i }),
      );

      for (const content of node.contents ?? []) {
        const contentId = uuidv7(); // created BEFORE asset extraction, so assets can use it
        rows.contents.push({
          id: contentId,
          section_id: sectionId,
          position: content.position,
          type: content.type,
          data: toStoredData(content, contentId),
        });
      }

      if (node.subsections?.length) {
        ancestors.push(sectionId);
        walk(node.subsections, ancestors);
        ancestors.pop();
      }
    }
  };

  walk(roots, []);
  return rows;
}
