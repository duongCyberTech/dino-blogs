/* ==========================================================================
   Dino Blogs — Blogs Feed with [My Blogs | All] Tabs & Infinite Scrolling
   ========================================================================== */

(function () {
  const CURRENT_USER = 'minh.chen';
  const PAGE_SIZE = 5;

  const SEED_BLOGS = [
    {
      id: 'b-101',
      title: 'Designing Closure Tables for Nested Topic Trees',
      topicGroup: 'Engineering',
      topicPath: 'Engineering / Databases / Postgres',
      author: 'minh.chen',
      initials: 'MC',
      date: 'Dec 10, 2026',
      sectionsCount: 6,
      reads: 14820,
      likes: 1140,
      comments: 142,
      hasAsset: true,
      assetLabel: 'ER Diagram • topic_trees',
      excerpt:
        'Adjacency lists break down once readers navigate four levels deep into nested knowledge hierarchies. By pairing a closure table with a depth index, every ancestor and subtree query resolves in a single index scan without recursive CTE overhead...',
    },
    {
      id: 'b-102',
      title: 'Refresh Token Rotation & Family Revocation in NestJS',
      topicGroup: 'Security',
      topicPath: 'Security / Authentication / JWT',
      author: 'minh.chen',
      initials: 'MC',
      date: 'Dec 08, 2026',
      sectionsCount: 5,
      reads: 13180,
      likes: 1290,
      comments: 164,
      hasAsset: true,
      assetLabel: 'Sequence • Token Reuse Detection',
      excerpt:
        'Short-lived access tokens only protect half the session lifecycle. When a rotated refresh token is presented twice, revoking the entire family_id immediately neutralizes token theft while keeping legitimate multi-device sessions predictable...',
    },
    {
      id: 'b-103',
      title: 'Why JSON-Driven Section Layouts Beat Rigid Templates',
      topicGroup: 'Frontend',
      topicPath: 'Frontend / Architecture / Rendering',
      author: 'minh.chen',
      initials: 'MC',
      date: 'Dec 05, 2026',
      sectionsCount: 7,
      reads: 10410,
      likes: 894,
      comments: 218,
      hasAsset: true,
      assetLabel: 'Layout JSON • section.layouts',
      excerpt:
        'Storing layout metadata inside section.layouts lets every section pick its own spatial rhythm—side-by-side diagrams, full-bleed code walkthroughs, or two-column comparisons—without mutating your database schema every time design evolves...',
    },
    {
      id: 'b-104',
      title: 'Event-Driven Cache Invalidation Across Multi-Region Edge Nodes',
      topicGroup: 'Architecture',
      topicPath: 'Architecture / Distributed Systems',
      author: 'elena.rodriguez',
      initials: 'ER',
      date: 'Dec 04, 2026',
      sectionsCount: 8,
      reads: 9840,
      likes: 760,
      comments: 88,
      hasAsset: true,
      assetLabel: 'Topology • Edge Fanout',
      excerpt:
        'Stale reads in a publishing platform are harmless until an author edits a typo and still sees the old paragraph. Here is how surrogate keys and lightweight pub/sub invalidation keep p99 read latency under 18ms globally...',
    },
    {
      id: 'b-105',
      title: 'Optimizing Infinite Scroll with IntersectionObserver & Cursor Pagination',
      topicGroup: 'Frontend',
      topicPath: 'Frontend / Performance / Feeds',
      author: 'minh.chen',
      initials: 'MC',
      date: 'Dec 02, 2026',
      sectionsCount: 4,
      reads: 6290,
      likes: 342,
      comments: 61,
      hasAsset: false,
      excerpt:
        'Offset pagination drifts whenever new posts arrive at the top of a feed, causing duplicate cards mid-scroll. Combining keyset cursors with a passive IntersectionObserver sentinel delivers rock-solid infinite scrolling at 60fps...',
    },
    {
      id: 'b-106',
      title: 'Hybrid Semantic + Lexical Search for Technical Knowledge Bases',
      topicGroup: 'AI & Data',
      topicPath: 'AI & Data / Retrieval / pgvector',
      author: 'kenji.sato',
      initials: 'KS',
      date: 'Nov 29, 2026',
      sectionsCount: 6,
      reads: 8120,
      likes: 615,
      comments: 94,
      hasAsset: true,
      assetLabel: 'Pipeline • Reciprocal Rank Fusion',
      excerpt:
        'Pure vector similarity often misses exact error codes and SQL identifiers, while BM25 alone misses conceptual synonyms. Reciprocal Rank Fusion over PostgreSQL full-text search and pgvector closes that gap cleanly...',
    },
    {
      id: 'b-107',
      title: 'PostgreSQL Indexing Strategies for Read-Heavy Feeds',
      topicGroup: 'Engineering',
      topicPath: 'Engineering / Databases / Indexing',
      author: 'minh.chen',
      initials: 'MC',
      date: 'Nov 26, 2026',
      sectionsCount: 5,
      reads: 4220,
      likes: 176,
      comments: 29,
      hasAsset: false,
      excerpt:
        'Covering indexes with INCLUDE columns eliminate heap fetches on hot feed queries. We benchmarked partial indexes, BRIN indexes, and composite B-trees against 4 million synthetic blog rows to measure real I/O savings...',
    },
    {
      id: 'b-108',
      title: 'Designing High-Contrast Editorial Interfaces in Blue, Black & White',
      topicGroup: 'Frontend',
      topicPath: 'Frontend / Design Systems / Typography',
      author: 'claire.dubois',
      initials: 'CD',
      date: 'Nov 24, 2026',
      sectionsCount: 4,
      reads: 7450,
      likes: 688,
      comments: 73,
      hasAsset: true,
      assetLabel: 'Token Scale • Contrast Ratios',
      excerpt:
        'When a reading platform removes decorative gradients and restricts color to a single cobalt accent, typography and spacing carry the entire hierarchy. Here is our exact token mapping between pure white light mode and obsidian dark mode...',
    },
    {
      id: 'b-109',
      title: 'Zero-Downtime Kysely Migrations in Production Containers',
      topicGroup: 'Engineering',
      topicPath: 'Engineering / DevOps / Migrations',
      author: 'minh.chen',
      initials: 'MC',
      date: 'Nov 21, 2026',
      sectionsCount: 5,
      reads: 5310,
      likes: 412,
      comments: 47,
      hasAsset: false,
      excerpt:
        'Expand-and-contract migrations prevent lock timeouts when rolling out schema changes across Kubernetes replicas. Learn how to split nullable column additions, backfills, and constraint validation into safe deploy steps...',
    },
    {
      id: 'b-110',
      title: 'Rate Limiting Public APIs Without Punishing Legitimate Readers',
      topicGroup: 'Security',
      topicPath: 'Security / Infrastructure / Rate Limits',
      author: 'omar.hassan',
      initials: 'OH',
      date: 'Nov 19, 2026',
      sectionsCount: 5,
      reads: 4890,
      likes: 305,
      comments: 38,
      hasAsset: false,
      excerpt:
        'Fixed-window counters create burst spikes at minute boundaries. Sliding window logs and token buckets tuned per endpoint tier keep scrapers out while giving authenticated writers generous headroom...',
    },
  ];

  // Expand into 28 total items (12 by current user, 16 by community) for realistic infinite scroll
  const ALL_BLOGS = [];
  for (let round = 0; round < 3; round++) {
    SEED_BLOGS.forEach((b, idx) => {
      if (round === 2 && idx >= 8) return;
      const isSecondOrThird = round > 0;
      ALL_BLOGS.push({
        ...b,
        id: `${b.id}-r${round}`,
        title: isSecondOrThird ? `${b.title} — Part ${round + 1}` : b.title,
        reads: Math.max(420, Math.round(b.reads / (round + 1))),
        likes: Math.max(38, Math.round(b.likes / (round + 1))),
        comments: Math.max(6, Math.round(b.comments / (round + 1))),
        date: round === 0 ? b.date : round === 1 ? `Nov ${18 - idx}, 2026` : `Oct ${26 - idx}, 2026`,
      });
    });
  }

  let activeTab = 'all';
  let activeTopic = 'All';
  let searchQuery = '';
  let sortBy = 'recent';
  let renderedCount = 0;
  let isLoading = false;

  function getFilteredBlogs() {
    let list = ALL_BLOGS.filter((blog) => {
      if (activeTab === 'my' && blog.author !== CURRENT_USER) return false;
      if (activeTopic !== 'All' && blog.topicGroup !== activeTopic) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const hay = `${blog.title} ${blog.topicPath} ${blog.author} ${blog.excerpt}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'reads') list.sort((a, b) => b.reads - a.reads);
    else if (sortBy === 'likes') list.sort((a, b) => b.likes - a.likes);
    else if (sortBy === 'comments') list.sort((a, b) => b.comments - a.comments);

    return list;
  }

  function createCardHtml(blog) {
    const isOwner = blog.author === CURRENT_USER;
    const cardClass = blog.hasAsset ? 'blog-preview-card' : 'blog-preview-card blog-preview-card--no-thumb';

    const thumbHtml = blog.hasAsset
      ? `
        <div class="blog-preview-thumb" aria-hidden="true">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="3"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
          <span class="mono" style="font-size:0.72rem;color:var(--text-secondary);text-align:center;">${blog.assetLabel}</span>
        </div>
      `
      : '';

    const ownerBadge = isOwner
      ? `<span class="badge badge-blue">Yours</span>`
      : '';

    const editLink = isOwner
      ? `<a href="./blog.html?mode=edit" class="btn btn-outline btn-sm">Edit</a>`
      : '';

    return `
      <article class="${cardClass}">
        <div style="display:flex;flex-direction:column;justify-content:space-between;min-width:0;">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="blog-topic-path" style="margin-bottom:0;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                </svg>
                ${blog.topicPath}
              </span>
              <div style="display:flex;align-items:center;gap:6px;">
                ${ownerBadge}
                <span class="badge badge-neutral mono">${blog.sectionsCount} sections</span>
              </div>
            </div>

            <h2 class="blog-preview-title">
              <a href="./blog.html">${blog.title}</a>
            </h2>

            <p class="blog-partial-excerpt">${blog.excerpt}</p>
          </div>

          <div class="blog-preview-footer">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="avatar-circle ${isOwner ? 'avatar-circle--blue' : ''}">${blog.initials}</span>
              <span style="font-size:0.84rem;font-weight:600;color:var(--text-primary);">${blog.author}</span>
              <span class="mono" style="font-size:0.75rem;color:var(--text-muted);">• ${blog.date}</span>
              <div class="blog-stats-inline" style="margin-left:6px;">
                <span title="Reads">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  ${blog.reads.toLocaleString()}
                </span>
                <span title="Likes">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                  ${blog.likes.toLocaleString()}
                </span>
                <span title="Comments">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                  ${blog.comments}
                </span>
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:8px;">
              ${editLink}
              <a href="./blog.html" class="btn btn-primary btn-sm">Read full blog →</a>
            </div>
          </div>
        </div>

        ${thumbHtml}
      </article>
    `;
  }

  function updateCounts() {
    const myCount = ALL_BLOGS.filter((b) => b.author === CURRENT_USER).length;
    const allCount = ALL_BLOGS.length;
    const myEl = document.getElementById('count-my');
    const allEl = document.getElementById('count-all');
    if (myEl) myEl.textContent = String(myCount);
    if (allEl) allEl.textContent = String(allCount);
  }

  function loadNextBatch(immediate = false) {
    if (isLoading) return;
    const filtered = getFilteredBlogs();
    const listEl = document.getElementById('blogs-feed-list');
    const skeletonEl = document.getElementById('feed-skeleton');
    const statusEl = document.getElementById('sentinel-status');
    const loadBtn = document.getElementById('load-more-btn');

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="card" style="text-align:center;padding:48px 24px;">
          <h3 class="card-title" style="margin-bottom:6px;">No matching blogs</h3>
          <p class="card-desc" style="margin-bottom:18px;">Try clearing your search filter or publish a new blog under this topic.</p>
          <a href="./blog-create.html" class="btn btn-primary btn-sm">Create New Blog</a>
        </div>
      `;
      statusEl.textContent = '';
      loadBtn.style.display = 'none';
      return;
    }

    if (renderedCount >= filtered.length) {
      statusEl.textContent = `Showing all ${filtered.length} blogs — you reached the end.`;
      loadBtn.style.display = 'none';
      return;
    }

    isLoading = true;
    const delay = immediate ? 0 : 420;
    if (!immediate) {
      skeletonEl.style.display = 'flex';
      statusEl.textContent = 'Loading more blogs...';
      loadBtn.style.display = 'none';
    }

    setTimeout(() => {
      const nextItems = filtered.slice(renderedCount, renderedCount + PAGE_SIZE);
      listEl.insertAdjacentHTML('beforeend', nextItems.map(createCardHtml).join(''));
      renderedCount += nextItems.length;
      skeletonEl.style.display = 'none';
      isLoading = false;

      if (renderedCount >= filtered.length) {
        statusEl.textContent = `Showing all ${filtered.length} blogs — you reached the end.`;
        loadBtn.style.display = 'none';
      } else {
        statusEl.textContent = `Showing ${renderedCount} of ${filtered.length} blogs — scroll to load more`;
        loadBtn.style.display = 'inline-flex';
      }
    }, delay);
  }

  function resetAndRender() {
    const listEl = document.getElementById('blogs-feed-list');
    listEl.innerHTML = '';
    renderedCount = 0;
    isLoading = false;
    loadNextBatch(true);
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateCounts();

    // Respect ?tab=my query param
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'my') {
      activeTab = 'my';
      document.getElementById('tab-my').classList.add('active');
      document.getElementById('tab-my').setAttribute('aria-selected', 'true');
      document.getElementById('tab-all').classList.remove('active');
      document.getElementById('tab-all').setAttribute('aria-selected', 'false');
    }

    // Tab switcher
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        document.querySelectorAll('[data-tab]').forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });
        resetAndRender();
      });
    });

    // Topic chips
    document.querySelectorAll('[data-topic]').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeTopic = chip.getAttribute('data-topic');
        document.querySelectorAll('[data-topic]').forEach((c) => c.classList.toggle('active', c === chip));
        resetAndRender();
      });
    });

    // Search & Sort
    document.getElementById('feed-search').addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      resetAndRender();
    });

    document.getElementById('feed-sort').addEventListener('change', (e) => {
      sortBy = e.target.value;
      resetAndRender();
    });

    // Manual load fallback
    document.getElementById('load-more-btn').addEventListener('click', () => loadNextBatch(false));

    // Infinite scroll via IntersectionObserver
    const sentinel = document.getElementById('scroll-sentinel');
    if ('IntersectionObserver' in window && sentinel) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            loadNextBatch(false);
          }
        },
        { rootMargin: '120px' }
      );
      observer.observe(sentinel);
    }

    resetAndRender();
  });
})();
