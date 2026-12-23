# Dino Blogs — Topics & Blogs Progressive Display Flow (UI Design & API Spec)

> **Scope:** Progressive-disclosure browsing flow from Root Topics → Subtopic Trees → Direct Topic Blogs → Blog Metadata & Lazy-Loaded Section Trees with Content Blocks.

---

## 1. End-to-End Display Flow

```text
/topics (Root Topics)
  ├─ [Expand]  ──▶ Lazy-fetches direct children (depth = 1)
  │                 └─ Each child item has:
  │                      ├─ [Expand]  ──▶ Lazy-fetches next single level (depth = 1)
  │                      └─ [Explore] ──▶ Navigates to /topics/:childId
  └─ [Explore] ──▶ Navigates to /topics/:rootId

/topics/:id (Topic Detail Page)
  ├─ Header: Breadcrumb path, current topic metadata, owner actions
  ├─ Section 1: Subtopics
  │    └─ Supports both Max-Depth view (1 | 2 | 3 | 5) AND per-node [Expand] + [Explore]
  └─ Section 2: Direct Blogs of Current Topic Node
       └─ Clicking any blog card ──▶ Navigates to /blogs/:blogId

/blogs/:id (Blog Reader Page)
  ├─ Header: Blog metadata (title, topic breadcrumb, author, status, dates, overview)
  └─ Root Sections List (depth = 0, ordered by position ASC)
       └─ Each section item has an [Expand / Collapse] toggle:
            └─ [Expand] ──▶ Lazy-fetches:
                             1. Current section's Contents (plain, media, table, grid + hydrated assets)
                             2. Next single-level Subsections (depth = 1, recursive [Expand / Collapse])
```

---

## 2. Revised UI Design per Page

### 2.1 Topics Explorer (`/topics`)
- **Primary View:** Recursive tree list (`TopicTreeRow`) backed by lazy single-level loading.
- **Root Level:** Displays paginated root topics (`depth = 0`) with search & scope filters (`All`, `My Topics`).
- **Node Controls (Consistent at Every Depth):**
  - **`Expand` / `Collapse` button:**
    - On first expand, fetches only direct children (`max_depth = 1`) for that node and caches them in Redux (`childrenByTopicId[nodeId]`).
    - Shows inline loading state while fetching and a retry action on error.
    - Subsequent expands read from cache without refetching.
  - **`Explore` button:** Navigates to `/topics/:id`.
  - **`+ Subtopic` button** *(root owners only)*: Opens modal to create a child under that node.
- **UI Revision from Existing Implementation:**
  - Update `frontend/src/components/topics/TopicTreeRow.tsx` from flat `max_depth=3` expansion to recursive `max_depth=1` expansion so every nested level has both `Expand` and `Explore`.

---

### 2.2 Topic Detail (`/topics/:id`)
- **Topic Overview Header:**
  - Breadcrumb trail (`Topics / Root / ... / Current Topic`).
  - Current topic title, description (`content`), depth badge, ownership badge (`Root Owner` / `Read-only`), created/updated timestamps.
  - Quick actions: `+ Add Subtopic` *(owner)* and `+ Write Blog in this Topic` (links to `/blogs/new?topic_id=:id`).
- **Section 1 — Subtopics:**
  - Mode switcher / controls supporting:
    - **Max Depth view** (`1`, `2`, `3`, `5`) + debounced search (`GET /topics/:id?max_depth=&search=`).
    - **Incremental Expand view** where each subtopic row uses recursive `TopicTreeRow` (`Expand` fetches `max_depth=1`, `Explore` navigates to `/topics/:subId`).
- **Section 2 — Direct Blogs of Current Topic:**
  - Replaces the current `"API Pending"` placeholder in `frontend/src/pages/TopicDetailPage.tsx`.
  - Displays published blogs whose `topic_id === currentTopic.id` in a responsive card grid (`BlogCard`) with search and pagination.
  - Clicking any blog card navigates to `/blogs/:blogId`.

---

### 2.3 Blog Reader (`/blogs/:id`)
- **Blog Metadata Header:**
  - Topic breadcrumb linking back to `/topics/:topic_id`.
  - Status badge (`Published` / `Draft`), article `title`, author chip (`username` + initials), published/updated date, estimated reading time, bookmark toggle, and root overview (`blog.content`).
- **Root Sections List (Main Reading Canvas):**
  - On initial load, displays the blog's **root sections** (`depth = 0`) ordered by `position ASC`.
  - Each section is rendered by a recursive **`SectionAccordionNode`** component:
    - **Header bar:** Section number (`1`, `1.1`, `1.2.1`), section `title`, optional metadata pills (`N blocks`, `M subsections`), and an **`Expand` / `Collapse`** button.
    - **On Expand (Lazy Fetch + Redux Cache):**
      1. Fetches current section's **contents** (ordered by `position ASC`) and **direct next-level subsections** (`depth = 1`, ordered by `position ASC`).
      2. Renders each content block according to its discriminated `type`:
         - `plain`: Editorial paragraphs (`data.content`).
         - `media`: `<img>` or `<video controls>` using hydrated `asset.url` + `data.caption`.
         - `table`: Responsive styled `<table>` using `data.headers` and `data.rows`.
         - `grid`: CSS grid layout constructed from `data.grids` (`number[][]`) rendering `plain` and `media` cells by `index`.
      3. Renders direct next-level **subsections** underneath as nested collapsed `SectionAccordionNode` items, each with its own `Expand` / `Collapse` toggle.
    - **On Collapse:** Hides contents and nested subsections cleanly without discarding cached data.
- **Sticky Right Sidebar (Table of Contents):**
  - Dynamically reflects loaded root sections and any expanded subsections, allowing quick scroll navigation.

---

## 3. Necessary Backend APIs

### 3.1 API Matrix

| Step | Endpoint | Status | Details & Required Changes |
| :--- | :--- | :---: | :--- |
| **1. Root Topics** | `GET /topics?page=&limit=&search=` | ✅ Exists | Currently guarded by `JwtAuthGuard` (make public if guests should browse). Optional: include `has_children` / `subtopic_count` and `blog_count`. |
| **1 & 2. Subtopics (Single-Level or Max Depth)** | `GET /topics/:id?max_depth=1&search=` | ✅ Exists | Already supports `max_depth=1` (for `Expand`) and `max_depth=N` (for Max-Depth view). |
| **2. Current Topic Metadata** | `GET /topics/:id/meta` *(or include `topic` + `ancestors` in response)* | ❌ Missing | Needed when navigating directly to a subtopic URL `/topics/:id`, since `GET /topics/:id` currently returns only descendant nodes. |
| **2. Direct Blogs of Topic** | `GET /blogs?topic_id=:id&page=&limit=&search=` *(or `GET /topics/:id/blogs`)* | ❌ Missing | Filter `blogs` where `topic_id = :id` and `status = 'published'`, ordered by `created_at DESC, id DESC`. *(Note: relax `isRootTopicOfAuthor` in `BlogsService` to check root tree ownership if blogs can be attached to subtopic nodes as well as root topics.)* |
| **3. Blog Metadata** | `GET /blogs/:id` | ✅ Exists | Add `NotFoundException` (404) when missing; optionally join `author.username` and `topic.title`. |
| **3. Root Sections of Blog** | `GET /sections/blog/:blog_id` | ⚠️ Needs update | Exists in `SectionsController`, but `SectionsRepository.fetchSectionsOfBlog` must add `.orderBy('position', 'asc')` (and optionally `has_subsections` / `content_count`). |
| **4. Next-Level Subsections** | `GET /sections/:section_id/subsections` | ❌ Missing | Query `section_trees` where `section_id = :id AND depth = 1` joined with `sections`, ordered by `position ASC`. |
| **4. Section Contents + Hydrated Assets** | `GET /contents/section/:section_id` | ❌ Missing route | `ContentsService.fetchContentsBySection` exists, but `ContentsController` has no route yet. Must add `.orderBy('position', 'asc')` and hydrate `assets` (`url`, `width`, `height`, `format`, `bytes`) onto `media` blocks and `grid` media items. |

---

### 3.2 Recommended Combined Endpoint for Step 4

To avoid firing 2 separate HTTP requests every time a reader expands a section, combine `subsections` and `contents` into a single endpoint:

#### `GET /sections/:section_id/expand`

**Response (`200 OK`):**
```json
{
  "section_id": "0195f1a2-...",
  "contents": [
    {
      "id": "0195f1a2-...",
      "section_id": "0195f1a2-...",
      "position": 0,
      "type": "plain",
      "data": {
        "content": "Paragraph text..."
      }
    },
    {
      "id": "0195f1a2-...",
      "section_id": "0195f1a2-...",
      "position": 1,
      "type": "media",
      "data": {
        "public_id": "dino-blogs/dev/tmp/...",
        "type": "image",
        "caption": "Architecture diagram",
        "asset": {
          "id": "0195f1a2-...",
          "url": "https://res.cloudinary.com/...",
          "format": "png",
          "width": 1200,
          "height": 800,
          "bytes": 148200
        }
      }
    },
    {
      "id": "0195f1a2-...",
      "section_id": "0195f1a2-...",
      "position": 2,
      "type": "table",
      "data": {
        "headers": ["Pattern", "Trade-off"],
        "rows": [["Closure Table", "Fast reads, extra rows on write"]]
      }
    },
    {
      "id": "0195f1a2-...",
      "section_id": "0195f1a2-...",
      "position": 3,
      "type": "grid",
      "data": {
        "grids": [[0, 1]],
        "data": [
          { "index": 0, "type": "plain", "content": { "content": "Left column text" } },
          {
            "index": 1,
            "type": "media",
            "content": {
              "public_id": "dino-blogs/...",
              "type": "image",
              "caption": "Right column visual",
              "asset": { "url": "https://res.cloudinary.com/...", "format": "webp", "width": 800, "height": 600, "bytes": 62100 }
            }
          }
        ]
      }
    }
  ],
  "subsections": [
    {
      "id": "0195f1a2-...",
      "blog_id": "0195f1a2-...",
      "title": "Token Rotation Details",
      "position": 0,
      "has_subsections": true,
      "content_count": 3
    }
  ]
}
```

---

## 4. Suggested Implementation Order

1. **Backend:**
   - Add `.orderBy('position', 'asc')` to `SectionsRepository.fetchSectionsOfBlog`.
   - Add `topic_id` query filter to `GET /blogs` (and relax root-only check if subtopics should own blogs).
   - Add `GET /topics/:id/meta` (current node + ancestors).
   - Add `GET /sections/:section_id/expand` (or separate `GET /sections/:section_id/subsections` + `GET /contents/section/:section_id` with `AssetsRepository` hydration).
2. **Frontend:**
   - Refactor `TopicTreeRow` to recursive single-level `Expand` (`max_depth=1`) + `Explore`.
   - Update `TopicDetailPage` to include the live **Direct Blogs** section + `Expand` mode in Subtopics.
   - Update `BlogDetailPage` to load root sections and render recursive `SectionAccordionNode` with lazy-loaded contents (`plain`, `media`, `table`, `grid`) and subsections.
