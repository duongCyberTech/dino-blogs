/* ==========================================================================
   Dino Blogs — Blog Detail Viewer & Owner Inline Editor
   ========================================================================== */

(function () {
  let isOwner = true;
  let isEditMode = false;
  let liked = false;
  let bookmarked = false;
  let likeCount = 1140;

  let blogData = {
    title: 'Designing Closure Tables for Nested Topic Trees',
    summary:
      'A practical guide to modeling arbitrarily deep Topic Trees and Section Trees in PostgreSQL using closure tables—enabling single-query breadcrumbs, subtree counts, and clean section ordering without recursive CTE bottlenecks.',
    author: 'minh.chen',
    initials: 'MC',
    publishedAt: 'Dec 10, 2026',
    readTime: '8 min read',
    sections: [
      {
        id: 'sec-1',
        title: '1. Why Adjacency Lists Struggle at Scale',
        layout: 'media-right',
        content:
          'When blogs are organized under hierarchical topics like Engineering → Databases → Postgres → Indexing, fetching every ancestor or computing total posts inside a subtree requires recursive SQL joins. Under high read traffic, deep recursive CTEs become harder to index and cache cleanly.',
        assetTitle: 'Table Comparison • Adjacency vs Closure',
        assetVisual: 'diagram-tree',
        subsections: [
          {
            id: 'sec-1-1',
            title: '1.1 Read vs. Write Trade-Offs',
            layout: 'single',
            content:
              'Knowledge platforms are overwhelmingly read-heavy (often 200:1 reads to topic mutations). Investing slightly more work when inserting a new topic node pays dividends on every feed load and breadcrumb render.',
          },
        ],
      },
      {
        id: 'sec-2',
        title: '2. Structuring topic_trees and section_trees',
        layout: 'media-left',
        content:
          'Every node stores a self-referencing row with depth = 0 plus one row for each ancestor-descendant pair. Because depth is persisted directly on the edge row, direct children are simply WHERE depth = 1 and full breadcrumbs order by depth DESC.',
        assetTitle: 'Schema • topic_trees (topic_id, subtopic_id, depth)',
        assetVisual: 'diagram-sql',
        subsections: [
          {
            id: 'sec-2-1',
            title: '2.1 Ordering Sibling Sections with position',
            layout: 'two-col',
            content:
              'Within each blog, sections combine a closure table (section_trees) for nesting with an integer position column so authors can reorder sibling blocks deterministically without rewriting parent IDs.',
          },
        ],
      },
      {
        id: 'sec-3',
        title: '3. Pairing Sections with JSON Layout Metadata',
        layout: 'media-top',
        content:
          'Rather than hardcoding one article template, each section persists a structured layouts JSON object (preset, mediaPlacement, columns). The frontend reads section.layouts to render text-only essays, side-by-side diagrams, or two-column comparisons seamlessly.',
        assetTitle: 'Runtime Render • section.layouts JSON Contract',
        assetVisual: 'diagram-layout',
        subsections: [],
      },
    ],
  };

  let comments = [
    {
      author: 'elena.rodriguez',
      initials: 'ER',
      time: '2 hours ago',
      body: 'Adding the composite index on (topic_id, depth) cut our topic tree sidebar query from 19ms down to 0.8ms. Great write-up!',
    },
    {
      author: 'kenji.sato',
      initials: 'KS',
      time: 'Yesterday',
      body: 'How do you handle moving an entire subtopic branch under a different root? Delete old ancestor paths outside the subtree and cross-join the new ancestors?',
    },
    {
      author: 'minh.chen',
      initials: 'MC',
      time: 'Yesterday',
      body: 'Exactly right — inside a single transaction we delete paths where ancestor is outside the subtree and descendant is inside, then insert the Cartesian product with the new parent ancestors.',
    },
  ];

  function renderAssetGraphic(kind, caption) {
    let inner = '';
    if (kind === 'diagram-tree') {
      inner = `
        <svg width="100%" height="120" viewBox="0 0 260 120" fill="none">
          <rect x="85" y="8" width="90" height="26" rx="6" fill="#2563EB" />
          <text x="130" y="25" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="10">Engineering</text>
          <line x1="130" y1="34" x2="65" y2="54" stroke="#60A5FA" stroke-width="1.5" />
          <line x1="130" y1="34" x2="195" y2="54" stroke="#60A5FA" stroke-width="1.5" />
          <rect x="20" y="54" width="90" height="24" rx="6" fill="#18181B" stroke="#3B82F6" />
          <text x="65" y="70" text-anchor="middle" fill="#DBEAFE" font-family="JetBrains Mono" font-size="10">Databases</text>
          <rect x="150" y="54" width="90" height="24" rx="6" fill="#18181B" stroke="#3F3F46" />
          <text x="195" y="70" text-anchor="middle" fill="#A1A1AA" font-family="JetBrains Mono" font-size="10">DevOps</text>
          <line x1="65" y1="78" x2="65" y2="94" stroke="#60A5FA" stroke-width="1.5" />
          <rect x="20" y="94" width="90" height="22" rx="6" fill="#0B1938" stroke="#60A5FA" />
          <text x="65" y="109" text-anchor="middle" fill="#93C5FD" font-family="JetBrains Mono" font-size="10">Postgres (d=2)</text>
        </svg>
      `;
    } else if (kind === 'diagram-sql') {
      inner = `
        <pre style="font-family:var(--font-mono);font-size:0.75rem;color:#BFDBFE;margin:0;line-height:1.6;width:100%;">SELECT t.title, tt.depth
FROM topic_trees tt
JOIN topics t ON t.id = tt.subtopic_id
WHERE tt.topic_id = $1
ORDER BY tt.depth ASC;</pre>
      `;
    } else {
      inner = `
        <pre style="font-family:var(--font-mono);font-size:0.75rem;color:#93C5FD;margin:0;line-height:1.6;width:100%;">{
  "preset": "media-top",
  "columns": 1,
  "mediaPlacement": "top",
  "showCaption": true
}</pre>
      `;
    }

    return `
      <figure class="asset-figure">
        <div class="asset-figure-canvas">${inner}</div>
        <figcaption>${caption}</figcaption>
      </figure>
    `;
  }

  function renderOutline() {
    const list = document.getElementById('section-outline-list');
    if (!list) return;
    let html = '';
    blogData.sections.forEach((sec, idx) => {
      html += `<li><a href="#${sec.id}" class="outline-link ${idx === 0 ? 'active' : ''}">${sec.title}</a></li>`;
      (sec.subsections || []).forEach((sub) => {
        html += `<li><a href="#${sub.id}" class="outline-link outline-link--sub">${sub.title}</a></li>`;
      });
    });
    list.innerHTML = html;
  }

  function renderHeader() {
    const el = document.getElementById('blog-header-area');
    if (!el) return;

    if (isEditMode) {
      el.innerHTML = `
        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label" for="edit-blog-title">Blog Title</label>
          <input type="text" id="edit-blog-title" class="form-input" value="${blogData.title.replace(/"/g, '&quot;')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="edit-blog-summary">Lead Summary (blogs.content)</label>
          <textarea id="edit-blog-summary" class="form-textarea">${blogData.summary}</textarea>
        </div>
      `;
      return;
    }

    el.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <span class="badge badge-blue mono">Engineering / Databases / Postgres</span>
        <span class="badge badge-neutral mono">${blogData.sections.length} sections</span>
      </div>
      <h1 style="font-size:clamp(1.75rem,3vw,2.35rem);font-weight:800;letter-spacing:-0.03em;line-height:1.18;margin-bottom:14px;">
        ${blogData.title}
      </h1>
      <p style="font-size:1.0625rem;color:var(--text-secondary);line-height:1.65;margin-bottom:20px;">
        ${blogData.summary}
      </p>
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding-top:16px;border-top:1px solid var(--border-default);">
        <span class="avatar-circle avatar-circle--blue">${blogData.initials}</span>
        <div>
          <div style="font-size:0.875rem;font-weight:700;color:var(--text-primary);">${blogData.author}</div>
          <div class="mono" style="font-size:0.75rem;color:var(--text-muted);">Published ${blogData.publishedAt} • ${blogData.readTime}</div>
        </div>
      </div>
    `;
  }

  function renderSectionBodyRead(sec) {
    const layoutClass = `layout-${sec.layout || 'single'}`;
    const hasAsset = Boolean(sec.assetTitle);
    const textHtml = `<p style="font-size:0.975rem;color:var(--text-secondary);line-height:1.75;">${sec.content}</p>`;

    if (!hasAsset || sec.layout === 'single') {
      return `<div class="layout-single">${textHtml}</div>`;
    }

    const assetHtml = renderAssetGraphic(sec.assetVisual || 'diagram-tree', sec.assetTitle);
    if (sec.layout === 'media-left' || sec.layout === 'media-top') {
      return `<div class="${layoutClass}">${assetHtml}${textHtml}</div>`;
    }
    if (sec.layout === 'two-col') {
      return `<div class="layout-two-col">${textHtml}${assetHtml}</div>`;
    }
    return `<div class="${layoutClass}">${textHtml}${assetHtml}</div>`;
  }

  function renderSections() {
    const container = document.getElementById('blog-sections-container');
    if (!container) return;

    if (isEditMode) {
      container.innerHTML = blogData.sections
        .map((sec, idx) => {
          const subsHtml = (sec.subsections || [])
            .map(
              (sub, sIdx) => `
              <div class="article-subsection-block" style="margin-top:16px;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                  <span class="mono" style="font-size:0.72rem;color:var(--accent-text);">SUBSECTION</span>
                </div>
                <div class="form-group" style="margin-bottom:10px;">
                  <input type="text" class="form-input" data-sub-title="${idx}-${sIdx}" value="${sub.title.replace(/"/g, '&quot;')}" />
                </div>
                <div class="form-group">
                  <textarea class="form-textarea" style="min-height:80px;" data-sub-content="${idx}-${sIdx}">${sub.content}</textarea>
                </div>
              </div>
            `
            )
            .join('');

          return `
            <section class="article-section-block" id="${sec.id}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap;">
                <span class="badge badge-neutral mono">Section ${idx + 1} • section.layouts.preset</span>
                <select class="form-select" style="width:210px;height:36px;font-size:0.84rem;" data-sec-layout="${idx}">
                  <option value="single" ${sec.layout === 'single' ? 'selected' : ''}>Layout: Single Column</option>
                  <option value="media-left" ${sec.layout === 'media-left' ? 'selected' : ''}>Layout: Media Left</option>
                  <option value="media-right" ${sec.layout === 'media-right' ? 'selected' : ''}>Layout: Media Right</option>
                  <option value="media-top" ${sec.layout === 'media-top' ? 'selected' : ''}>Layout: Media Top</option>
                  <option value="two-col" ${sec.layout === 'two-col' ? 'selected' : ''}>Layout: Two-Column Split</option>
                </select>
              </div>
              <div class="form-group" style="margin-bottom:12px;">
                <input type="text" class="form-input" data-sec-title="${idx}" value="${sec.title.replace(/"/g, '&quot;')}" />
              </div>
              <div class="form-group">
                <textarea class="form-textarea" data-sec-content="${idx}">${sec.content}</textarea>
              </div>
              ${subsHtml}
            </section>
          `;
        })
        .join('');
      return;
    }

    container.innerHTML = blogData.sections
      .map((sec) => {
        const subsHtml = (sec.subsections || [])
          .map(
            (sub) => `
            <div class="article-subsection-block" id="${sub.id}">
              <h3 style="font-size:1.0625rem;font-weight:700;margin-bottom:8px;color:var(--text-primary);">${sub.title}</h3>
              <p style="font-size:0.95rem;color:var(--text-secondary);line-height:1.7;">${sub.content}</p>
            </div>
          `
          )
          .join('');

        return `
          <section class="article-section-block" id="${sec.id}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
              <h2 style="font-size:1.35rem;font-weight:700;letter-spacing:-0.02em;color:var(--text-primary);">${sec.title}</h2>
              <span class="mono" style="font-size:0.72rem;color:var(--text-muted);">layout: ${sec.layout}</span>
            </div>
            ${renderSectionBodyRead(sec)}
            ${subsHtml}
          </section>
        `;
      })
      .join('');
  }

  function renderComments() {
    const list = document.getElementById('comments-list');
    const countEl = document.getElementById('comment-count');
    if (countEl) countEl.textContent = String(comments.length);
    if (!list) return;

    list.innerHTML = comments
      .map(
        (c) => `
        <div style="padding:14px 16px;border-radius:var(--radius-md);border:1px solid var(--border-default);background:var(--bg-subtle);">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="avatar-circle ${c.author === 'minh.chen' ? 'avatar-circle--blue' : ''}" style="width:24px;height:24px;font-size:0.7rem;">${c.initials}</span>
              <strong style="font-size:0.85rem;">${c.author}</strong>
              ${c.author === 'minh.chen' ? '<span class="badge badge-blue">Author</span>' : ''}
            </div>
            <span class="mono" style="font-size:0.72rem;color:var(--text-muted);">${c.time}</span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-secondary);line-height:1.6;">${c.body}</p>
        </div>
      `
      )
      .join('');
  }

  function syncToolbarState() {
    const ownerToolbar = document.getElementById('owner-toolbar');
    const enterBtn = document.getElementById('enter-edit-btn');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    const saveBtn = document.getElementById('save-edit-btn');
    const statusEl = document.getElementById('owner-mode-status');
    const addBar = document.getElementById('edit-add-section-bar');

    ownerToolbar.style.display = isOwner ? 'flex' : 'none';
    enterBtn.style.display = isEditMode ? 'none' : 'inline-flex';
    cancelBtn.style.display = isEditMode ? 'inline-flex' : 'none';
    saveBtn.style.display = isEditMode ? 'inline-flex' : 'none';
    addBar.style.display = isOwner && isEditMode ? 'block' : 'none';

    statusEl.textContent = isEditMode
      ? 'Editing mode active — modify text or section.layouts presets, then save.'
      : 'You own this blog. Switch to edit mode to update text or section layouts.';
  }

  function commitEditsFromDom() {
    const titleInput = document.getElementById('edit-blog-title');
    const summaryInput = document.getElementById('edit-blog-summary');
    if (titleInput) blogData.title = titleInput.value.trim() || blogData.title;
    if (summaryInput) blogData.summary = summaryInput.value.trim() || blogData.summary;

    blogData.sections.forEach((sec, idx) => {
      const t = document.querySelector(`[data-sec-title="${idx}"]`);
      const c = document.querySelector(`[data-sec-content="${idx}"]`);
      const l = document.querySelector(`[data-sec-layout="${idx}"]`);
      if (t) sec.title = t.value.trim() || sec.title;
      if (c) sec.content = c.value.trim() || sec.content;
      if (l) sec.layout = l.value;

      (sec.subsections || []).forEach((sub, sIdx) => {
        const st = document.querySelector(`[data-sub-title="${idx}-${sIdx}"]`);
        const sc = document.querySelector(`[data-sub-content="${idx}-${sIdx}"]`);
        if (st) sub.title = st.value.trim() || sub.title;
        if (sc) sub.content = sc.value.trim() || sub.content;
      });
    });
  }

  function renderAll() {
    syncToolbarState();
    renderOutline();
    renderHeader();
    renderSections();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'edit') {
      isOwner = true;
      isEditMode = true;
    }

    const ownerToggle = document.getElementById('toggle-owner-view');
    if (ownerToggle) {
      ownerToggle.addEventListener('change', (e) => {
        isOwner = e.target.checked;
        if (!isOwner) isEditMode = false;
        renderAll();
        window.showDinoToast(isOwner ? 'Switched to Owner view' : 'Switched to Reader view');
      });
    }

    document.getElementById('enter-edit-btn').addEventListener('click', () => {
      isEditMode = true;
      renderAll();
    });

    document.getElementById('cancel-edit-btn').addEventListener('click', () => {
      isEditMode = false;
      renderAll();
      window.showDinoToast('Edits discarded');
    });

    document.getElementById('save-edit-btn').addEventListener('click', () => {
      commitEditsFromDom();
      isEditMode = false;
      renderAll();
      window.showDinoToast('Blog changes saved', 'success');
    });

    document.getElementById('add-new-section-btn').addEventListener('click', () => {
      commitEditsFromDom();
      const nextNum = blogData.sections.length + 1;
      blogData.sections.push({
        id: `sec-${nextNum}`,
        title: `${nextNum}. New Section`,
        layout: 'single',
        content: 'Write your section content here or select a layout preset above.',
        subsections: [],
      });
      renderAll();
    });

    // Like & Bookmark
    const likeBtn = document.getElementById('like-blog-btn');
    likeBtn.addEventListener('click', () => {
      liked = !liked;
      likeCount += liked ? 1 : -1;
      document.getElementById('like-count').textContent = likeCount.toLocaleString();
      likeBtn.classList.toggle('btn-primary', liked);
      likeBtn.classList.toggle('btn-outline', !liked);
      window.showDinoToast(liked ? 'Liked blog' : 'Like removed', liked ? 'success' : 'info');
    });

    const bmBtn = document.getElementById('bookmark-blog-btn');
    bmBtn.addEventListener('click', () => {
      bookmarked = !bookmarked;
      bmBtn.textContent = bookmarked ? 'Saved in Bookmarks ✓' : 'Save to Bookmarks';
      window.showDinoToast(bookmarked ? 'Bookmarked for later' : 'Removed from bookmarks');
    });

    // Post comment
    document.getElementById('comment-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('comment-input');
      const body = input.value.trim();
      if (!body) return;
      comments.unshift({
        author: 'minh.chen',
        initials: 'MC',
        time: 'Just now',
        body,
      });
      input.value = '';
      renderComments();
      window.showDinoToast('Comment posted', 'success');
    });

    renderAll();
    renderComments();
  });
})();
