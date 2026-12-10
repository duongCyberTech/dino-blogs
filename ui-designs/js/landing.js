/* ==========================================================================
   Dino Blogs — Landing Page Interactivity
   ========================================================================== */

(function () {
  // Interactive Hero Topic Tree Data
  const PREVIEW_DATA = {
    'backend-auth': {
      path: 'topics / engineering / jwt-refresh-rotation',
      tag: 'Engineering / Auth',
      title: 'Designing Token Rotation with Refresh Families',
      summary:
        'A structured walkthrough on preventing token replay attacks using hashed refresh tokens, family tracking, and automatic revocation.',
      sections: [
        ['01', 'Why stateless JWTs need stateful rotation'],
        ['02', 'Database schema for refresh_tokens & family_id'],
        ['03', 'Detecting reuse and revoking compromised chains'],
      ],
      author: '@minh.dev',
      meta: '6 sections • 8 min read',
    },
    'topic-trees': {
      path: 'topics / architecture / closure-tables',
      tag: 'Architecture / SQL',
      title: 'Modeling Hierarchical Knowledge with Closure Tables',
      summary:
        'How to query deeply nested topic trees and sub-sections in PostgreSQL with constant-time ancestor lookups and clean migrations.',
      sections: [
        ['01', 'Adjacency lists vs. closure tables'],
        ['02', 'Indexing (topic_id, subtopic_id, depth)'],
        ['03', 'Moving subtrees safely in transactions'],
      ],
      author: '@linh.arch',
      meta: '5 sections • 7 min read',
    },
    'design-tokens': {
      path: 'topics / design / high-contrast-tokens',
      tag: 'Design Systems / UI',
      title: 'Blue, Black, and White: Building a High-Contrast Editorial UI',
      summary:
        'Why disciplined 3-color systems improve reading comprehension and how semantic CSS custom properties power seamless dark mode.',
      sections: [
        ['01', 'Tonal scales for Cobalt Blue & Obsidian Ink'],
        ['02', 'Mapping light and dark semantic surfaces'],
        ['03', 'Accessible focus rings and hairline borders'],
      ],
      author: '@hana.ui',
      meta: '4 sections • 5 min read',
    },
  };

  // Sample Blog Feed Data
  const BLOG_POSTS = [
    {
      id: 'post-1',
      topic: 'Engineering',
      topicPath: 'Engineering / Backend',
      title: 'Zero-Downtime PostgreSQL Migrations in Production',
      excerpt:
        'Practical expand-and-contract patterns for renaming columns, adding indexes concurrently, and keeping NestJS services online.',
      author: 'Minh Tran',
      initials: 'MT',
      sections: 5,
      readTime: '7 min',
    },
    {
      id: 'post-2',
      topic: 'Architecture',
      topicPath: 'Architecture / Data',
      title: 'Organizing Long-Form Knowledge into Section Trees',
      excerpt:
        'Why flat blog posts break down for deep technical guides, and how nested sections make complex documentation scannable.',
      author: 'Linh Nguyen',
      initials: 'LN',
      sections: 4,
      readTime: '6 min',
    },
    {
      id: 'post-3',
      topic: 'Design',
      topicPath: 'Design / Typography',
      title: 'Typography Rules for Effortless Technical Reading',
      excerpt:
        'Choosing line lengths, modular heading scales, and monospace accents so readers stay focused from introduction to conclusion.',
      author: 'Hana Pham',
      initials: 'HP',
      sections: 3,
      readTime: '5 min',
    },
    {
      id: 'post-4',
      topic: 'AI & Data',
      topicPath: 'AI & Data / Search',
      title: 'Hybrid Keyword + Vector Search for Knowledge Bases',
      excerpt:
        'Combining PostgreSQL full-text search with semantic embeddings to surface the exact section a reader is looking for.',
      author: 'Khoa Le',
      initials: 'KL',
      sections: 6,
      readTime: '9 min',
    },
    {
      id: 'post-5',
      topic: 'Engineering',
      topicPath: 'Engineering / Security',
      title: 'Argon2id & Token Hashing: Practical Auth Hardening',
      excerpt:
        'A concise checklist for password hashing parameters, timing-safe comparisons, and cookie security in modern web apps.',
      author: 'An Vu',
      initials: 'AV',
      sections: 4,
      readTime: '6 min',
    },
    {
      id: 'post-6',
      topic: 'Career',
      topicPath: 'Career / Writing',
      title: 'Writing in Public as a Compounding Engineering Habit',
      excerpt:
        'How documenting debugging notes and architecture decisions turns everyday work into a lasting personal knowledge library.',
      author: 'Tuan Do',
      initials: 'TD',
      sections: 3,
      readTime: '4 min',
    },
  ];

  let activeTopic = 'All';
  let searchQuery = '';
  const savedIds = new Set();

  function initHeroPreview() {
    const buttons = document.querySelectorAll('[data-preview-key]');
    if (!buttons.length) return;

    function renderPreview(key) {
      const data = PREVIEW_DATA[key];
      if (!data) return;

      document.getElementById('preview-path').textContent = data.path;
      document.getElementById('preview-tag').textContent = data.tag;
      document.getElementById('preview-title').textContent = data.title;
      document.getElementById('preview-summary').textContent = data.summary;
      document.getElementById('preview-author').textContent = data.author;
      document.getElementById('preview-meta').textContent = data.meta;

      const sectionsEl = document.getElementById('preview-sections');
      sectionsEl.innerHTML = data.sections
        .map(
          ([num, label]) =>
            `<div class="preview-section-item"><div><span class="sec-num">${num}</span>${label}</div><span>→</span></div>`
        )
        .join('');
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderPreview(btn.getAttribute('data-preview-key'));
      });
    });

    renderPreview('backend-auth');
  }

  function renderBlogGrid() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = BLOG_POSTS.filter((post) => {
      const matchesTopic = activeTopic === 'All' || post.topic === activeTopic;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.topicPath.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q);
      return matchesTopic && matchesQuery;
    });

    if (!filtered.length) {
      grid.innerHTML =
        '<div class="empty-state">No blogs matched your filter. Try another topic or search keyword.</div>';
      return;
    }

    grid.innerHTML = filtered
      .map((post) => {
        const isSaved = savedIds.has(post.id);
        return `
          <article class="blog-card">
            <div>
              <div class="blog-card-top">
                <span class="badge badge-blue mono">${post.topicPath}</span>
                <button
                  type="button"
                  class="bookmark-btn ${isSaved ? 'saved' : ''}"
                  data-bookmark-id="${post.id}"
                  aria-label="${isSaved ? 'Remove bookmark' : 'Bookmark article'}"
                  title="${isSaved ? 'Saved' : 'Save for later'}"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                  </svg>
                </button>
              </div>
              <h3 class="blog-card-title">${post.title}</h3>
              <p class="blog-card-excerpt">${post.excerpt}</p>
            </div>
            <div class="blog-card-meta">
              <div class="author-chip">
                <span class="author-avatar">${post.initials}</span>
                <span>${post.author}</span>
              </div>
              <span class="mono">${post.sections} sections · ${post.readTime}</span>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-bookmark-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-bookmark-id');
        if (savedIds.has(id)) {
          savedIds.delete(id);
          window.showDinoToast('Removed from reading list', 'info');
        } else {
          savedIds.add(id);
          window.showDinoToast('Saved to reading list (mock)', 'success');
        }
        renderBlogGrid();
      });
    });
  }

  function initFeedControls() {
    document.querySelectorAll('[data-topic-filter]').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('[data-topic-filter]').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeTopic = pill.getAttribute('data-topic-filter');
        renderBlogGrid();
      });
    });

    const searchInput = document.getElementById('feed-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderBlogGrid();
      });
    }

    renderBlogGrid();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeroPreview();
    initFeedControls();
  });
})();
