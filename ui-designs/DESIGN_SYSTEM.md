# Dino Blogs — UI Design System & Specification

> **Product:** Dino Blogs — A structured knowledge-sharing and blogging platform organized around Blogs, Sections, and Topic Trees.  
> **Primary Palette:** Blue, Black, and White (with structured tonal variants).  
> **Frontend Stack:** React, Tailwind CSS, Redux.  
> **Current Design Scope:** Phase 1 (Landing, Login, Register) + Phase 2 (User Dashboard, Blogs Infinite-Scroll Feed, Blog Detail & Owner Edit, 3-Step Blog Creation Studio, Admin Dashboard, Admin System Config).

---

## 1. Design Philosophy

Dino Blogs is designed around **editorial clarity and structured knowledge**. The visual language pairs high-contrast **Obsidian Black** and **Pure White** surfaces for effortless long-form reading with **Royal Cobalt Blue** as the singular, intentional action and focus color.

- **Clarity First:** Generous whitespace, sharp typographic hierarchy, and clean hairline borders.
- **High-Contrast Restraint:** Black and white do 90% of the structural work; Blue signals interactivity, navigation hierarchy, and primary calls to action.
- **Dual-Mode Ready:** All surface, text, and border tokens map cleanly between **Light Mode** (White-dominant) and **Dark Mode** (Black-dominant).

---

## 2. Color System (Blue, Black, White & Variants)

All colors are defined as CSS custom properties in [`css/tokens.css`](./css/tokens.css).

### 2.1 Primary Blue Palette (`--blue-*`)

Used for primary CTAs, active states, links, focus rings, brand accents, and knowledge topic indicators.

| Token | Hex | RGB | Role / Usage |
| :--- | :--- | :--- | :--- |
| `--blue-50` | `#EFF6FF` | `239, 246, 255` | Subtle blue surface wash, soft badge fill, hover tint |
| `--blue-100` | `#DBEAFE` | `219, 234, 254` | Active filter chip background, info callout background |
| `--blue-200` | `#BFDBFE` | `191, 219, 254` | Focus ring halo (light mode), subtle accented borders |
| `--blue-300` | `#93C5FD` | `147, 197, 253` | Dark-mode subtle highlight, secondary chart/tree lines |
| `--blue-400` | `#60A5FA` | `96, 165, 250` | Dark-mode links, icons, and hover accents |
| `--blue-500` | `#3B82F6` | `59, 130, 246` | Bright accent, progress indicators, active dark-mode buttons |
| `--blue-600` | `#2563EB` | `37, 99, 235` | **Primary Brand Blue** — main CTAs, brand mark, primary links |
| `--blue-700` | `#1D4ED8` | `29, 78, 216` | Primary button hover state, emphasized links |
| `--blue-800` | `#1E40AF` | `30, 64, 175` | Primary button pressed/active state, high-contrast blue text |
| `--blue-900` | `#1E3A8A` | `30, 58, 138` | Deep navy accent container, dark-mode badge surface |
| `--blue-950` | `#0B1938` | `11, 25, 56` | Midnight blue ambient glow and gradient anchor on black surfaces |

### 2.2 Black & Ink Palette (`--black-*`)

Used for primary typography, dark surfaces, high-contrast editorial sections, and dark-mode canvases.

| Token | Hex | RGB | Role / Usage |
| :--- | :--- | :--- | :--- |
| `--black-pure` | `#000000` | `0, 0, 0` | Pure black — extreme contrast anchors, logo mark |
| `--black-950` | `#09090B` | `9, 9, 11` | **Primary Ink (Light)** / **Primary Canvas (Dark)** |
| `--black-900` | `#111114` | `17, 17, 20` | Auth split-panel surface, dark CTA banner, dark elevated surface |
| `--black-800` | `#18181B` | `24, 24, 27` | Dark mode cards, primary dark buttons, strong subheadings |
| `--black-700` | `#27272A` | `39, 39, 42` | Dark mode borders, secondary dark pills, dividers on dark |
| `--black-600` | `#3F3F46` | `63, 63, 70` | Secondary body ink (light mode), strong dark-mode borders |
| `--black-500` | `#52525B` | `82, 82, 91` | Body copy & descriptions on light surfaces |
| `--black-400` | `#71717A` | `113, 113, 122` | Muted metadata, timestamps, read-time, input placeholders |
| `--black-300` | `#A1A1AA` | `161, 161, 170` | Disabled text, subtle icons, dark-mode muted body |

### 2.3 White & Light Surface Palette (`--white-*`)

Used for light-mode canvases, elevated cards, inputs, hairline dividers, and text on dark surfaces.

| Token | Hex | RGB | Role / Usage |
| :--- | :--- | :--- | :--- |
| `--white-pure` | `#FFFFFF` | `255, 255, 255` | **Primary Canvas (Light)** / **Primary Text (Dark)** / Cards |
| `--white-50` | `#FAFAFB` | `250, 250, 251` | Subtle alternating section background (Light) |
| `--white-100` | `#F4F4F6` | `244, 244, 246` | Input background, tag pills, secondary button fill |
| `--white-200` | `#E4E4E7` | `228, 228, 231` | Standard 1px hairline border, card outlines, dividers |
| `--white-300` | `#D4D4D8` | `212, 212, 216` | Hover borders, stronger input outlines |

### 2.4 Minimal Semantic Feedback Tokens

Reserved strictly for form validation and password strength indicators so they never compete with the Blue/Black/White brand identity.

| Token | Hex | Role / Usage |
| :--- | :--- | :--- |
| `--status-success` | `#16A34A` | Valid field / strong password indicator |
| `--status-warning` | `#D97706` | Medium password strength |
| `--status-error` | `#DC2626` | Form validation error text & border |
| `--status-error-bg` | `#FEF2F2` | Subtle error banner surface (light mode) |

### 2.5 Theme Token Mapping (Light vs. Dark)

| Semantic Token | Light Mode (Default) | Dark Mode (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--bg-canvas` | `--white-pure` (`#FFFFFF`) | `--black-950` (`#09090B`) |
| `--bg-subtle` | `--white-50` (`#FAFAFB`) | `--black-900` (`#111114`) |
| `--bg-surface` | `--white-pure` (`#FFFFFF`) | `--black-800` (`#18181B`) |
| `--bg-muted` | `--white-100` (`#F4F4F6`) | `--black-700` (`#27272A`) |
| `--text-primary` | `--black-950` (`#09090B`) | `--white-pure` (`#FFFFFF`) |
| `--text-secondary` | `--black-500` (`#52525B`) | `--black-300` (`#A1A1AA`) |
| `--text-muted` | `--black-400` (`#71717A`) | `--black-400` (`#71717A`) |
| `--border-default` | `--white-200` (`#E4E4E7`) | `--black-700` (`#27272A`) |
| `--accent-primary` | `--blue-600` (`#2563EB`) | `--blue-500` (`#3B82F6`) |
| `--accent-hover` | `--blue-700` (`#1D4ED8`) | `--blue-400` (`#60A5FA`) |
| `--accent-soft` | `--blue-50` (`#EFF6FF`) | `rgba(37, 99, 235, 0.16)` |

---

## 3. Typography

- **Display & UI Sans:** `'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **Monospace (Metadata, Topic Paths, Code Snippets):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`

| Scale | Size | Line Height | Weight | Tracking | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Display XL` | `clamp(2.5rem, 5vw, 3.75rem)` | `1.08` | `800` | `-0.03em` | Landing Hero H1 |
| `Heading 1` | `2rem` (`32px`) | `1.2` | `700` | `-0.025em` | Auth Page Title, Section H2 |
| `Heading 2` | `1.5rem` (`24px`) | `1.3` | `700` | `-0.02em` | Feature Block Titles |
| `Heading 3` | `1.125rem` (`18px`) | `1.4` | `600` | `-0.015em` | Blog Card Titles |
| `Body` | `1rem` (`16px`) | `1.6` | `400` | `0` | Standard paragraphs, summaries |
| `Body SM` | `0.875rem` (`14px`) | `1.5` | `400/500` | `0` | Form labels, nav links, card excerpts |
| `Caption / Mono` | `0.75rem` (`12px`) | `1.4` | `500/600` | `0.02em` | Topic tags, dates, reading time, breadcrumbs |

---

## 4. Layout, Spacing, Radii & Elevation

- **Max Container Width:** `1200px` with `24px` horizontal gutter (`16px` on mobile).
- **Spacing Scale:** `4px` base unit (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96px`).
- **Border Radii:**
  - `--radius-sm`: `6px` (badges, small inputs)
  - `--radius-md`: `10px` (buttons, text inputs)
  - `--radius-lg`: `16px` (blog cards, panels)
  - `--radius-xl`: `24px` (hero preview frame, CTA banner)
  - `--radius-full`: `9999px` (filter pills, avatars)
- **Shadows:** Crisp, low-opacity black shadows with a subtle blue glow reserved for primary CTAs (`--shadow-blue`).

---

## 5. Designed Pages (Phase 1 — Completed)

### 5.1 Landing Page ([`index.html`](./index.html))
- **Sticky Navigation Bar:** Brand mark (`Dino Blogs`), anchor links (`Explore`, `Topic Trees`, `Why Dino`), Light/Dark theme toggle, `Log in` link, and `Start Writing` primary CTA.
- **Editorial Hero Section:** Value proposition for structured knowledge sharing, dual CTAs, platform metrics, and an interactive **Live Knowledge Preview** card illustrating nested `Topic Trees` and `Blog Sections`.
- **Discover Knowledge Feed:** Live search input, interactive topic filter pills (`All`, `Engineering`, `Architecture`, `Design`, `AI & Data`, `Career`), responsive 3-column blog cards with author, topic path, section count, read time, and interactive bookmark toggle.
- **Structured Knowledge Showcase:** 3-pillar explanation highlighting **Topic Trees**, **Modular Sections**, and **Distraction-Free Reading** (aligned with the backend schema: `topics`, `topic_trees`, `blogs`, `sections`, `section_trees`).
- **High-Contrast Black & Blue CTA Banner:** Conversion strip inviting readers and writers to join.
- **Footer:** Clean links and copyright.

### 5.2 Login Page ([`login.html`](./login.html))
- **Split-Screen Layout:**
  - **Left Brand Panel (Obsidian Black `#111114` + Blue Accent):** Editorial headline, knowledge-tree motif, and curated reader/writer highlight.
  - **Right Form Panel (Pure White `#FFFFFF` / Dark Surface):**
    - `Email` input (validated as email, trimmed & lowercased to match `LoginRequestDto`).
    - `Password` input with show/hide visibility toggle.
    - `Remember me` checkbox + `Forgot password?` link.
    - Full-width Royal Blue `Sign In` button.
    - Link to Register page (`Create an account`).

### 5.3 Register Page ([`register.html`](./register.html))
- **Split-Screen Layout:**
  - **Left Brand Panel:** Writer-focused onboarding value points (publish structured blogs, organize topic trees, build a knowledge base).
  - **Right Form Panel:**
    - `Username` input (required, matches `RegisterDto.username`).
    - `Email` input (required, valid email, matches `RegisterDto.email`).
    - `Password` input (required, minimum 8 characters, matches `RegisterDto.password`) with **live password strength meter** and requirement indicator.
    - `Confirm Password` input (client-side match validation).
    - Terms agreement checkbox.
    - Full-width Royal Blue `Create Account` button.
    - Link to Login page (`Sign in`).

---

## 6. Designed Pages (Phase 2 — Completed)

### 6.1 User Side

| Page | File | Key Highlights |
| :--- | :--- | :--- |
| **User Dashboard** | [`dashboard.html`](./dashboard.html) | Quick-start "Create New Blog" launcher banner, 7D/30D/90D KPI strip, interactive Top Blogs Leaderboard (`Reads` / `Likes` / `Comments`), multi-metric Engagement Velocity SVG chart, #1 category leader cards, and recent posts/drafts table |
| **Blogs Feed (Infinite Scroll)** | [`blogs.html`](./blogs.html) | Two-tab switcher (`My Blogs` \| `All`) with live counts, search/sort/topic filters, partial blog preview cards with bottom excerpt fade and asset thumbnails, and `IntersectionObserver`-driven infinite scrolling with skeleton loaders |
| **Blog Detail & Owner Edit** | [`blog.html`](./blog.html) | Sticky nested Section Tree outline sidebar, full article rendering for all 4 typed content blocks (`plain`, `media` [image/video], `grid` [`grids[][]` CSS Grid], `table`), optional **Show Types** inspector toggle, interactive Likes & Comments, and **Owner View** inline editing |
| **Blog Creation Studio** | [`blog-create.html`](./blog-create.html) | 3-step guided flow: **01** Choose or Create Topic (`topics` / `topic_trees`) -> **02** Create Blog Metadata (`blogs`) -> **03** Build Sections & Subsections (`sections` / `section_trees`) with ordered typed `contents[]` blocks (`plain`, `media`, `grid` matrix builder, `table` cell editor), Live Display preview, and Backend JSON Payload inspector |
| **Topic List & Create Topic Modal** | [`topics.html`](./topics.html) | Summary KPI strip (Total / Root / Subtopics / My Topics), scope tabs (`All` \| `My Topics` \| `Root Only`), search, **Grid / Tree** layout switcher, primary **Create Topic** button, root-owner-gated `+ Subtopic` triggers, and an accessible **Create Topic Modal** (`title`, optional `parent_topic_id` filtered to root-owned trees with live hierarchy path preview, `content`) |

### 6.2 Admin Side

| Page | File | Key Highlights |
| :--- | :--- | :--- |
| **Admin Dashboard** | [`admin-dashboard.html`](./admin-dashboard.html) | Obsidian Black sidebar rail, platform-wide KPI cards (Users, Blogs, Topic Nodes, Active Sessions), 14-day interactive Activity Bar Chart (`Reads` / `New Blogs` / `Signups`), Infrastructure Health checks, and Content Moderation Queue (`Approve` / `Flag`) |
| **Admin System Config** | [`admin-config.html`](./admin-config.html) | Categorized configuration workspace (`General`, `Content & Layouts`, `Auth & Security`, `Storage`) covering registration policy, topic/section tree depth limits, enabled `section.layout` presets, JWT/refresh token rotation settings, and sticky unsaved-changes bar |

---

## 7. Ownership & Access Control UI Rules

All user-facing pages in `ui-designs/` and `frontend/` must enforce the following ownership rules in the UI (in addition to backend authorization checks):

1. **Resource Ownership Rule:**
   - Only the **owner** of a resource (`resource.user_id === currentUser.id` or `blog.author_id === currentUser.id`) can **create child items**, **modify**, or **delete** that resource.
   - Non-owners must receive a clean **read-only** view: mutation controls (`Edit`, `Delete`, `+ Subtopic`, `+ Subsection`, etc.) are hidden rather than exposed as failing actions.
2. **Multi-Level / Hierarchical Entities Rule (Topics & Sections):**
   - For tree-structured entities (`topics` / `topic_trees`, `sections` / `section_trees`), **only the root node owner** (`root.user_id === currentUser.id`) can **create**, **update**, or **delete** any node within that tree.
   - **Topic List & Topic Detail:** `+ Subtopic`, `Edit`, and `Delete` actions are shown only when the signed-in user owns the **root topic** of that node's tree.
   - **Create Topic Modal:** Any authenticated user can create a new **Root Topic** (`parent_topic_id = null`), while the **Parent Topic** selector only lists topics belonging to trees whose root is owned by the signed-in user.

---

## 8. Frontend Tech Stack & Implementation Mapping

When translating these HTML/CSS/JS mocks into the production `frontend/` application, the target stack is:

- **UI Library:** **React** (TypeScript, component-driven architecture)
- **Styling:** **Tailwind CSS** (utility-first styling backed by the Blue/Black/White design tokens)
- **State Management:** **Redux** (Redux Toolkit slices for global client & auth state)

### 8.1 Tailwind CSS Token Integration
- Map all custom color scales (`blue-50..950`, `black-pure / 950..300`, `white-pure / 50..300`) and semantic tokens (`bg-canvas`, `bg-surface`, `text-primary`, `accent-primary`, etc.) into Tailwind CSS (`@theme` in Tailwind v4 or `theme.extend.colors` in `tailwind.config.*`).
- Configure `darkMode: ['selector', '[data-theme="dark"]']` (or `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`) to match the mock theme switcher.
- Keep `Plus Jakarta Sans` (`font-sans`) and `JetBrains Mono` (`font-mono`) registered in Tailwind's font family scale.

### 8.2 React Component Breakdown (Phase 1)
- **Shared UI Primitives:** `BrandLogo`, `Button`, `Badge`, `InputField`, `PasswordInput`, `ThemeToggle`, `Toast`
- **Layout:** `Navbar`, `MobileDrawer`, `Footer`, `AuthSplitLayout`
- **Landing Page:** `HeroSection`, `InteractiveTopicTreePreview`, `DiscoverFeed`, `TopicFilterPills`, `BlogCard`, `FeaturePillars`, `CtaBanner`
- **Auth Pages:** `LoginPage` (`LoginForm`), `RegisterPage` (`RegisterForm`, `PasswordStrengthMeter`)

### 8.3 Redux Store Structure
- `authSlice`: `accessToken`, `user`, `isAuthenticated`, `status`, `error` — handles `login`, `register`, token refresh, and logout flows aligned with `LoginRequestDto` and `RegisterDto`.
- `uiSlice`: `theme` (`'light' | 'dark'`), active toast notifications, mobile drawer state.
- `blogsSlice` *(Phase 2)*: blog feed list, active topic filter, search query, bookmarks, and selected blog/sections.
- `topicsSlice` *(Phase 2)*: topic list and hierarchical `topic_trees` state.

---

## 9. Mock File Directory

```text
ui-designs/
├── DESIGN_SYSTEM.md      # This documentation
├── index.html            # Landing Page mock
├── login.html            # Login Page mock
├── register.html         # Register Page mock
├── dashboard.html        # User Dashboard (create blog + top read/like/comment charts)
├── blogs.html            # Blogs Feed ([My Blogs | All] + partial previews + infinite scroll)
├── topics.html           # Topic List Page (Grid/Tree views + Create Topic button & modal)
├── blog.html             # Blog Detail Viewer (plain|media|grid|table) & Owner Inline Editor
├── blog-create.html      # 3-Step Blog Creation Studio (Topic -> Blog -> Sections & Typed Contents)
├── admin-dashboard.html  # Admin Dashboard (telemetry, health, moderation queue)
├── admin-config.html     # Admin System Config (general, content/layouts, auth, storage)
├── css/
│   ├── tokens.css        # All Blue, Black, White color tokens & typography/spacing vars
│   ├── base.css          # Reset, buttons, inputs, navbar, badges, toast, footer
│   ├── landing.css       # Landing page layout, hero preview, feed cards, features
│   ├── auth.css          # Split-screen auth pages & password strength meter
│   ├── app.css           # Authenticated user shell, charts, infinite feed, editor, admin shell
│   └── topics.css        # Topic list KPIs, Grid/Tree views, and Create Topic modal
└── js/
    ├── theme.js          # Light/Dark mode persistence + mobile menu + toast helper
    ├── landing.js        # Topic filtering, live search, bookmarking, interactive preview
    ├── auth.js           # DTO-aligned validation, password toggle, strength meter, mock submit
    ├── dashboard.js      # Top blogs leaderboard charts (reads/likes/comments) & quick draft
    ├── blogs.js          # [My Blogs | All] tab state, filtering & IntersectionObserver infinite scroll
    ├── topics.js         # Topic list state, Grid/Tree rendering, Create Topic modal & validation
    ├── content-renderer.js # Shared display renderer for plain, media (image/video), grid & table
    ├── blog.js           # Full blog renderer for typed contents, owner inline edit mode & comments
    ├── blog-create.js    # 3-step creation flow, topic creator, section tree & typed content block studio
    └── admin.js          # Admin activity chart, moderation actions, config dirty-state tracking
```
