export interface MockBlogSection {
  id: string;
  order: string;
  title: string;
  depth: number;
  summary: string;
}

/**
 * Fallback author display until backend joins `users.username` on GET /blogs and GET /blogs/:id.
 */
const MOCK_AUTHOR_NAMES = [
  'Minh Tran',
  'Linh Nguyen',
  'Hana Pham',
  'Khoa Le',
  'An Vu',
  'Tuan Do',
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getMockAuthorDisplay(
  authorId: string,
  currentUser?: { id: string; username?: string; email?: string } | null,
): { name: string; handle: string; initials: string; isMocked: boolean } {
  if (currentUser && currentUser.id === authorId) {
    const name = currentUser.username || currentUser.email?.split('@')[0] || 'You';
    const parts = name.split(/[\s._-]+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();
    return { name, handle: `@${name}`, initials, isMocked: false };
  }

  const name = MOCK_AUTHOR_NAMES[hashString(authorId) % MOCK_AUTHOR_NAMES.length];
  const parts = name.split(' ');
  const initials = `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  const handle = `@${parts[0].toLowerCase()}.${authorId.slice(0, 4)}`;
  return { name, handle, initials, isMocked: true };
}

export function estimateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export function buildExcerpt(content: string, maxLength = 150): string {
  const plain = content.replace(/[#*_`>\-\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

/**
 * Mock section tree outline for BlogDetailPage until GET /blogs/:id/sections is implemented.
 * Extracts markdown headings if present in `content`, otherwise generates a structured outline.
 */
export function getMockSectionsForBlog(blogId: string, content: string): MockBlogSection[] {
  const headingLines = content
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^#{1,3}\s+/.test(line));

  if (headingLines.length > 0) {
    return headingLines.map((line, index) => {
      const match = line.match(/^(#{1,3})\s+(.*)$/);
      const depth = match ? Math.max(0, match[1].length - 1) : 0;
      const title = match ? match[2].trim() : line;
      return {
        id: `${blogId}-sec-${index + 1}`,
        order: String(index + 1).padStart(2, '0'),
        title,
        depth,
        summary: 'Derived from article heading (mock section tree)',
      };
    });
  }

  return [
    {
      id: `${blogId}-sec-1`,
      order: '01',
      title: 'Overview & Context',
      depth: 0,
      summary: 'Core concepts and motivation behind this guide.',
    },
    {
      id: `${blogId}-sec-2`,
      order: '02',
      title: 'Implementation Details',
      depth: 1,
      summary: 'Key patterns, trade-offs, and architecture notes.',
    },
    {
      id: `${blogId}-sec-3`,
      order: '03',
      title: 'Summary & Next Steps',
      depth: 0,
      summary: 'Takeaways and references for further reading.',
    },
  ];
}
