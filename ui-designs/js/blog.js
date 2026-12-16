/* ==========================================================================
   Dino Blogs — Blog Detail Viewer & Owner Inline Editor
   Renders & edits Sections with Typed Contents: plain | media | grid | table
   ========================================================================== */

(function () {
  const {
    escapeHtml,
    renderContentBlock,
    renderRichTextEditor,
    bindRichTextEditors,
  } = window.DinoContentRenderer;

  let isOwner = true;
  let isEditMode = false;
  let liked = false;
  let bookmarked = false;
  let likeCount = 1140;

  let blogData = {
    title: 'Designing Closure Tables & Typed Section Contents in Dino Blogs',
    summary:
      'A practical guide to modeling arbitrarily deep Section Trees paired with ordered, strongly typed content blocks (plain, media, grid, table) in PostgreSQL and rendering them cleanly on the frontend.',
    author: 'minh.chen',
    initials: 'MC',
    publishedAt: 'Dec 16, 2026',
    readTime: '8 min read',
    sections: [
      {
        id: 'sec-1',
        title: '1. Hierarchical Sections & Ordered Contents',
        contents: [
          {
            position: 0,
            type: 'plain',
            data: {
              content:
                '<p>Instead of stuffing an entire section into a single markdown blob, <strong>Dino Blogs</strong> separates structure from presentation: the <code>sections</code> table stores hierarchy and order, while the <code>contents</code> table holds typed blocks (<code>plain</code>, <code>media</code>, <code>grid</code>, <code>table</code>) ordered by <code>position</code>.</p>',
            },
          },
          {
            position: 1,
            type: 'media',
            data: {
              url: 'preset://schema-erd',
              type: 'image',
              caption: 'Fig 1. One-to-many relationship between sections and typed contents (jsonb)',
            },
          },
        ],
        subsections: [
          {
            id: 'sec-1-1',
            title: '1.1 Adjacency List vs. Closure Table Comparison',
            contents: [
              {
                position: 0,
                type: 'table',
                data: {
                  headers: ['Approach', 'Subtree Query', 'Breadcrumb Query', 'Insert Cost'],
                  rows: [
                    ['Adjacency List', 'Recursive CTE', 'Recursive CTE', 'O(1) single row'],
                    ['Closure Table (section_trees)', 'Single index scan', 'Single JOIN + ORDER BY depth', 'O(depth) rows'],
                    ['Nested Sets', 'BETWEEN range scan', 'BETWEEN range scan', 'O(N) rebalance'],
                  ],
                },
              },
            ],
          },
        ],
      },
      {
        id: 'sec-2',
        title: '2. Matrix Bento Layouts with GridContent',
        contents: [
          {
            position: 0,
            type: 'plain',
            data: {
              content:
                'When an author wants a diagram beside two stacked takeaways, a GridContent block encodes the spatial geometry inside grids: number[][] and maps each slot index to either a PlainContent or MediaContent item.',
            },
          },
          {
            position: 1,
            type: 'grid',
            data: {
              grids: [
                [0, 1],
                [0, 2],
              ],
              data: [
                {
                  url: 'preset://grid-matrix',
                  type: 'image',
                  caption: 'grids: [[0,1], [0,2]] — slot 0 spans both rows',
                },
                {
                  content:
                    'Row 1, Col 2 (Plain): Repeating index 0 in the first column tells CSS Grid to assign grid-area: c0 across both rows automatically.',
                },
                {
                  content:
                    'Row 2, Col 2 (Plain): On mobile viewports below 720px, all grid cells gracefully collapse into a single readable vertical stack.',
                },
              ],
            },
          },
        ],
        subsections: [
          {
            id: 'sec-2-1',
            title: '2.1 Embedded Video Walkthrough (MediaContent: video)',
            contents: [
              {
                position: 0,
                type: 'media',
                data: {
                  url: 'https://assets.dinoblogs.dev/grid-content-demo.mp4',
                  type: 'video',
                  caption: 'Walkthrough (03:18) — Building a 3-slot bento grid in Dino Blogs Studio',
                },
              },
            ],
          },
        ],
      },
      {
        id: 'sec-3',
        title: '3. Top-Banner Grid & Benchmark Summary',
        contents: [
          {
            position: 0,
            type: 'grid',
            data: {
              grids: [
                [0, 0],
                [1, 2],
              ],
              data: [
                {
                  url: 'preset://closure-tree',
                  type: 'image',
                  caption: 'Full-width top span via grids: [[0,0], [1,2]]',
                },
                {
                  content:
                    'Read Performance: Fetching a blog with 12 sections and 36 typed content blocks resolves in under 3.1ms p95 using a single indexed join.',
                },
                {
                  content:
                    'Schema Evolution: Adding a future content type only requires extending the content_types enum and adding one renderer component.',
                },
              ],
            },
          },
          {
            position: 1,
            type: 'table',
            data: {
              headers: ['Query', 'Rows Scanned', 'p50 Latency', 'p95 Latency'],
              rows: [
                ['fetchRootSectionsOfBlog', '8', '0.6 ms', '1.4 ms'],
                ['fetchSubtree + contents', '44', '1.5 ms', '3.1 ms'],
                ['insertSection + section_trees', '4', '1.1 ms', '2.4 ms'],
              ],
            },
          },
        ],
        subsections: [],
      },
    ],
  };

  let comments = [
    {
      author: 'elena.rodriguez',
      initials: 'ER',
      time: '2 hours ago',
      body: 'The grids: number[][] matrix design is super clean — mapping indices to CSS grid-template-areas means zero brittle pixel math.',
    },
    {
      author: 'kenji.sato',
      initials: 'KS',
      time: 'Yesterday',
      body: 'Love that GridContent cells accept both PlainContent and MediaContent. Really easy to validate with class-validator too.',
    },
  ];

  function renderOutline() {
    const list = document.getElementById('section-outline-list');
    if (!list) return;
    let html = '';
    blogData.sections.forEach((sec, idx) => {
      html += `<li><a href="#${sec.id}" class="outline-link ${idx === 0 ? 'active' : ''}">${escapeHtml(sec.title)}</a></li>`;
      (sec.subsections || []).forEach((sub) => {
        html += `<li><a href="#${sub.id}" class="outline-link outline-link--sub">${escapeHtml(sub.title)}</a></li>`;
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
          <input type="text" id="edit-blog-title" class="form-input" value="${escapeHtml(blogData.title)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="edit-blog-summary">Lead Summary (blogs.content)</label>
          <textarea id="edit-blog-summary" class="form-textarea">${escapeHtml(blogData.summary)}</textarea>
        </div>
      `;
      return;
    }

    el.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <span class="badge badge-blue mono">Engineering / Databases / Postgres</span>
        <span class="badge badge-neutral mono">${blogData.sections.length} sections</span>
        <span class="badge badge-neutral mono">plain · media · grid · table</span>
      </div>
      <h1 style="font-size:clamp(1.75rem,3vw,2.35rem);font-weight:800;letter-spacing:-0.03em;line-height:1.18;margin-bottom:14px;">
        ${escapeHtml(blogData.title)}
      </h1>
      <p style="font-size:1.0625rem;color:var(--text-secondary);line-height:1.65;margin-bottom:20px;">
        ${escapeHtml(blogData.summary)}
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

  function renderEditContentBlock(block, keyPrefix) {
    if (block.type === 'plain') {
      return renderRichTextEditor({
        idAttr: `data-edit-plain="${keyPrefix}"`,
        value: block.data.content,
        placeholder: 'Write rich section content...',
      });
    }
    if (block.type === 'media') {
      return `
        <div style="display:grid;grid-template-columns:130px 1fr;gap:8px;margin-bottom:8px;">
          <select class="form-select" style="height:38px;" data-edit-mtype="${keyPrefix}">
            <option value="image" ${block.data.type !== 'video' ? 'selected' : ''}>image</option>
            <option value="video" ${block.data.type === 'video' ? 'selected' : ''}>video</option>
          </select>
          <input type="text" class="form-input mono" style="height:38px;" data-edit-murl="${keyPrefix}" value="${escapeHtml(block.data.url)}" />
        </div>
        <input type="text" class="form-input" style="height:38px;" data-edit-mcap="${keyPrefix}" value="${escapeHtml(block.data.caption)}" placeholder="Caption" />
      `;
    }
    if (block.type === 'grid') {
      return `
        <div class="mono" style="font-size:0.75rem;color:var(--text-muted);margin-bottom:8px;">grids: ${JSON.stringify(block.data.grids)}</div>
        ${block.data.data
          .map((item, sIdx) => {
            const isMedia = Object.prototype.hasOwnProperty.call(item, 'url');
            return isMedia
              ? `<input type="text" class="form-input mono" style="height:36px;margin-bottom:6px;" data-edit-gcap="${keyPrefix}-${sIdx}" value="${escapeHtml(item.caption || '')}" placeholder="Slot ${sIdx} media caption" />`
              : `<div style="margin-bottom:8px;">${renderRichTextEditor({
                  idAttr: `data-edit-gtext="${keyPrefix}-${sIdx}"`,
                  value: item.content || '',
                  placeholder: `Slot ${sIdx} rich text...`,
                  compact: true,
                })}</div>`;
          })
          .join('')}
      `;
    }
    if (block.type === 'table') {
      return `
        <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:6px;">Table (${block.data.headers.length} columns × ${block.data.rows.length} rows) — edit headers (comma-separated):</div>
        <input type="text" class="form-input mono" style="height:38px;" data-edit-theaders="${keyPrefix}" value="${escapeHtml(block.data.headers.join(', '))}" />
      `;
    }
    return '';
  }

  function renderSections() {
    const container = document.getElementById('blog-sections-container');
    if (!container) return;

    if (isEditMode) {
      container.innerHTML = blogData.sections
        .map((sec, sIdx) => {
          const blocksHtml = sec.contents
            .map(
              (blk, bIdx) => `
              <div class="content-block-card" style="margin-bottom:12px;">
                <div class="content-block-head">
                  <span class="badge badge-blue mono">type: ${blk.type} • pos: ${bIdx}</span>
                  <button type="button" class="btn btn-ghost btn-sm" style="color:var(--status-error);" data-del-sec-block="${sIdx}-${bIdx}">Remove</button>
                </div>
                <div class="content-block-body">${renderEditContentBlock(blk, `${sIdx}-${bIdx}`)}</div>
              </div>
            `
            )
            .join('');

          return `
            <section class="article-section-block" id="${sec.id}">
              <div class="form-group" style="margin-bottom:14px;">
                <label class="form-label">Section ${sIdx + 1} Title</label>
                <input type="text" class="form-input" data-sec-title="${sIdx}" value="${escapeHtml(sec.title)}" />
              </div>
              ${blocksHtml}
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                <button type="button" class="btn btn-outline btn-sm" data-quick-add="${sIdx}-plain">+ Plain</button>
                <button type="button" class="btn btn-outline btn-sm" data-quick-add="${sIdx}-media">+ Media</button>
                <button type="button" class="btn btn-outline btn-sm" data-quick-add="${sIdx}-grid">+ Grid</button>
                <button type="button" class="btn btn-outline btn-sm" data-quick-add="${sIdx}-table">+ Table</button>
              </div>
            </section>
          `;
        })
        .join('');

      bindRichTextEditors(container);

      container.querySelectorAll('[data-del-sec-block]').forEach((btn) => {
        btn.addEventListener('click', () => {
          commitEditsFromDom();
          const [sIdx, bIdx] = btn.getAttribute('data-del-sec-block').split('-').map(Number);
          blogData.sections[sIdx].contents.splice(bIdx, 1);
          renderSections();
        });
      });

      container.querySelectorAll('[data-quick-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
          commitEditsFromDom();
          const [sIdxStr, type] = btn.getAttribute('data-quick-add').split('-');
          const sIdx = Number(sIdxStr);
          const sec = blogData.sections[sIdx];
          const pos = sec.contents.length;
          if (type === 'plain') {
            sec.contents.push({ position: pos, type: 'plain', data: { content: 'New paragraph block.' } });
          } else if (type === 'media') {
            sec.contents.push({
              position: pos,
              type: 'media',
              data: { url: 'preset://closure-tree', type: 'image', caption: 'New diagram asset' },
            });
          } else if (type === 'grid') {
            sec.contents.push({
              position: pos,
              type: 'grid',
              data: {
                grids: [[0, 1]],
                data: [
                  { content: 'Left grid cell content.' },
                  { content: 'Right grid cell content.' },
                ],
              },
            });
          } else if (type === 'table') {
            sec.contents.push({
              position: pos,
              type: 'table',
              data: { headers: ['Key', 'Value'], rows: [['example', 'data']] },
            });
          }
          renderSections();
        });
      });
      return;
    }

    container.innerHTML = blogData.sections
      .map((sec) => {
        const blocksHtml = sec.contents
          .map((blk) => renderContentBlock(blk, { withInspectorBadge: true }))
          .join('');

        const subsHtml = (sec.subsections || [])
          .map((sub) => {
            const subBlocksHtml = sub.contents
              .map((blk) => renderContentBlock(blk, { withInspectorBadge: true }))
              .join('');
            return `
              <div class="article-subsection-block" id="${sub.id}">
                <h3 style="font-size:1.1rem;font-weight:700;margin-bottom:12px;color:var(--text-primary);">${escapeHtml(sub.title)}</h3>
                <div class="reader-content-stack">${subBlocksHtml}</div>
              </div>
            `;
          })
          .join('');

        return `
          <section class="article-section-block" id="${sec.id}">
            <h2 style="font-size:1.35rem;font-weight:700;letter-spacing:-0.02em;color:var(--text-primary);margin-bottom:16px;">
              ${escapeHtml(sec.title)}
            </h2>
            <div class="reader-content-stack">${blocksHtml}</div>
            ${subsHtml}
          </section>
        `;
      })
      .join('');
  }

  function commitEditsFromDom() {
    const titleInput = document.getElementById('edit-blog-title');
    const summaryInput = document.getElementById('edit-blog-summary');
    if (titleInput) blogData.title = titleInput.value.trim() || blogData.title;
    if (summaryInput) blogData.summary = summaryInput.value.trim() || blogData.summary;

    blogData.sections.forEach((sec, sIdx) => {
      const t = document.querySelector(`[data-sec-title="${sIdx}"]`);
      if (t) sec.title = t.value.trim() || sec.title;

      sec.contents.forEach((blk, bIdx) => {
        const key = `${sIdx}-${bIdx}`;
        if (blk.type === 'plain') {
          const el = document.querySelector(`[data-edit-plain="${key}"]`);
          if (el) blk.data.content = el.innerHTML;
        } else if (blk.type === 'media') {
          const mt = document.querySelector(`[data-edit-mtype="${key}"]`);
          const mu = document.querySelector(`[data-edit-murl="${key}"]`);
          const mc = document.querySelector(`[data-edit-mcap="${key}"]`);
          if (mt) blk.data.type = mt.value;
          if (mu) blk.data.url = mu.value.trim();
          if (mc) blk.data.caption = mc.value;
        } else if (blk.type === 'grid') {
          blk.data.data.forEach((item, slotIdx) => {
            const gt = document.querySelector(`[data-edit-gtext="${key}-${slotIdx}"]`);
            const gc = document.querySelector(`[data-edit-gcap="${key}-${slotIdx}"]`);
            if (gt) item.content = gt.innerHTML;
            if (gc) item.caption = gc.value;
          });
        } else if (blk.type === 'table') {
          const th = document.querySelector(`[data-edit-theaders="${key}"]`);
          if (th) {
            const nextHeaders = th.value.split(',').map((s) => s.trim()).filter(Boolean);
            if (nextHeaders.length) blk.data.headers = nextHeaders;
          }
        }
      });
    });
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
              <strong style="font-size:0.85rem;">${escapeHtml(c.author)}</strong>
            </div>
            <span class="mono" style="font-size:0.72rem;color:var(--text-muted);">${c.time}</span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-secondary);line-height:1.6;">${escapeHtml(c.body)}</p>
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
      ? 'Editing mode active — update or add plain, media, grid, and table blocks, then save.'
      : 'You own this blog. Switch to edit mode to modify sections and typed content blocks.';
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

    const typeBadgesToggle = document.getElementById('toggle-type-badges');
    if (typeBadgesToggle) {
      typeBadgesToggle.addEventListener('change', (e) => {
        document.body.classList.toggle('show-content-types', e.target.checked);
      });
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
      window.showDinoToast('Blog & typed contents saved', 'success');
    });

    document.getElementById('add-new-section-btn').addEventListener('click', () => {
      commitEditsFromDom();
      const nextNum = blogData.sections.length + 1;
      blogData.sections.push({
        id: `sec-${nextNum}`,
        title: `${nextNum}. New Section`,
        contents: [
          {
            position: 0,
            type: 'plain',
            data: { content: 'Write your section content or add media, grid, and table blocks below.' },
          },
        ],
        subsections: [],
      });
      renderAll();
    });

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
