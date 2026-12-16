/* ==========================================================================
   Dino Blogs — 3-Step Blog Creation Studio with Typed Content Blocks
   Supports: plain | media (image/video) | grid (grids[][] + data[]) | table
   ========================================================================== */

(function () {
  const {
    escapeHtml,
    renderContentBlock,
    renderRichTextEditor,
    bindRichTextEditors,
  } = window.DinoContentRenderer;

  let currentStep = 1;
  let studioView = 'edit'; // 'edit' | 'preview' | 'json'

  const GRID_PRESETS = [
    { id: '2col', label: '2-Col Split', grids: [[0, 1]], slots: 2 },
    { id: '3col', label: '3-Col Row', grids: [[0, 1, 2]], slots: 3 },
    { id: 'hero-left', label: 'Left Span', grids: [[0, 1], [0, 2]], slots: 3 },
    { id: 'top-banner', label: 'Top Banner', grids: [[0, 0], [1, 2]], slots: 3 },
    { id: 'bottom-banner', label: 'Bottom Span', grids: [[0, 1], [2, 2]], slots: 3 },
  ];

  let topics = [
    { id: 't-eng', parentId: null, title: 'Engineering', desc: 'Core software engineering, data, and systems', count: 24 },
    { id: 't-db', parentId: 't-eng', title: 'Databases', desc: 'SQL engines, migrations, and schema modeling', count: 14 },
    { id: 't-pg', parentId: 't-db', title: 'PostgreSQL', desc: 'Closure tables, JSONB, and Kysely patterns', count: 9 },
    { id: 't-idx', parentId: 't-db', title: 'Indexing & Tuning', desc: 'Covering indexes, EXPLAIN plans, query optimization', count: 5 },
    { id: 't-devops', parentId: 't-eng', title: 'DevOps & Containers', desc: 'Docker builds, CI/CD, zero-downtime deploys', count: 10 },
    { id: 't-fe', parentId: null, title: 'Frontend', desc: 'UI architecture, rendering, and design systems', count: 15 },
    { id: 't-fe-arch', parentId: 't-fe', title: 'Architecture', desc: 'Typed content blocks, layout engines, state', count: 9 },
    { id: 't-fe-perf', parentId: 't-fe', title: 'Performance', desc: 'Infinite scroll, virtualization, Core Web Vitals', count: 6 },
    { id: 't-sec', parentId: null, title: 'Security', desc: 'Application security and session lifecycle', count: 11 },
    { id: 't-auth', parentId: 't-sec', title: 'Authentication', desc: 'JWT access tokens and refresh token rotation', count: 7 },
    { id: 't-ai', parentId: null, title: 'AI & Data', desc: 'Search, embeddings, and retrieval pipelines', count: 6 },
  ];
  let expandedTopicIds = new Set(['t-eng', 't-db', 't-fe', 't-sec']);
  let selectedTopicId = 't-pg';

  function getTopicPath(topicId) {
    const chain = [];
    let cur = topics.find((t) => t.id === topicId);
    while (cur) {
      chain.unshift(cur.title);
      cur = cur.parentId ? topics.find((t) => t.id === cur.parentId) : null;
    }
    return chain.join(' / ');
  }

  function updateSelectedTopicPill() {
    const pill = document.getElementById('selected-topic-pill');
    if (pill) pill.textContent = `Topic: ${getTopicPath(selectedTopicId)}`;
  }

  function renderParentTopicOptions() {
    const sel = document.getElementById('new-topic-parent');
    if (!sel) return;
    const prevVal = sel.value;
    const opts = ['<option value="">None — Create as Root Topic</option>'];

    function visit(parentId, depth) {
      topics
        .filter((t) => t.parentId === parentId)
        .forEach((t) => {
          const prefix = depth > 0 ? `${'— '.repeat(depth)}` : '';
          opts.push(`<option value="${escapeHtml(t.id)}">${prefix}${escapeHtml(getTopicPath(t.id))}</option>`);
          visit(t.id, depth + 1);
        });
    }
    visit(null, 0);
    sel.innerHTML = opts.join('');
    if (prevVal && topics.some((t) => t.id === prevVal)) sel.value = prevVal;
  }

  let sections = [
    {
      id: 'sec-1',
      parent_section_id: null,
      position: 0,
      title: '1. Why Typed Content Blocks Beat Monolithic Text',
      contents: [
        {
          id: 'c-1',
          position: 0,
          type: 'plain',
          data: {
            content:
              '<p>Each section in <strong>Dino Blogs</strong> owns an ordered sequence of typed content blocks stored in the <code>contents</code> table.</p><ul><li>Mix <strong>rich prose</strong>, diagrams, and video walkthroughs</li><li>Compose multi-cell bento <code>grid</code> blocks and comparison <code>table</code> blocks</li></ul>',
          },
        },
        {
          id: 'c-2',
          position: 1,
          type: 'media',
          data: {
            url: 'preset://schema-erd',
            type: 'image',
            caption: 'Fig 1. sections (1) → contents (N) with type enum(plain, media, grid, table)',
          },
        },
      ],
    },
    {
      id: 'sec-1-1',
      parent_section_id: 'sec-1',
      position: 1,
      title: '1.1 Composing Bento Grids with grids: number[][]',
      contents: [
        {
          id: 'c-3',
          position: 0,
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
                caption: 'Slot 0 spans 2 rows via [[0,1],[0,2]]',
              },
              {
                content:
                  'Slot 1 (Plain): Repeating the same slot index across adjacent matrix cells automatically creates row or column spans in CSS Grid.',
              },
              {
                content:
                  'Slot 2 (Plain): Every cell in data[] can hold either a PlainContent object or a MediaContent object.',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'sec-2',
      parent_section_id: null,
      position: 2,
      title: '2. Comparing All Four Content Types',
      contents: [
        {
          id: 'c-4',
          position: 0,
          type: 'table',
          data: {
            headers: ['Content Type', 'JSON Data Shape', 'Primary Use Case'],
            rows: [
              ['plain', '{ content: string }', 'Narrative paragraphs, notes, explanations'],
              ['media', '{ url, type: image|video, caption }', 'Diagrams, screenshots, embedded videos'],
              ['grid', '{ grids: number[][], data: (Plain|Media)[] }', 'Side-by-side comparisons & bento layouts'],
              ['table', '{ headers: string[], rows: string[][] }', 'Benchmarks, API specs, feature matrices'],
            ],
          },
        },
      ],
    },
  ];

  let selectedSectionId = 'sec-1';

  function getSelectedSection() {
    return sections.find((s) => s.id === selectedSectionId) || sections[0];
  }

  function normalizePositions(sec) {
    sec.contents.forEach((c, idx) => {
      c.position = idx;
    });
  }

  function setStep(step) {
    currentStep = step;
    [1, 2, 3].forEach((n) => {
      const panel = document.getElementById(`step-panel-${n}`);
      if (panel) panel.style.display = n === step ? 'block' : 'none';
    });
    document.querySelectorAll('.step-pill').forEach((pill) => {
      const n = Number(pill.getAttribute('data-step'));
      pill.classList.toggle('active', n === step);
      pill.classList.toggle('completed', n < step);
    });
  }

  function setStudioView(view) {
    studioView = view;
    document.querySelectorAll('[data-studio-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-studio-view') === view);
    });
    document.getElementById('studio-view-edit').style.display = view === 'edit' ? 'flex' : 'none';
    document.getElementById('studio-view-preview').style.display = view === 'preview' ? 'block' : 'none';
    document.getElementById('studio-view-json').style.display = view === 'json' ? 'block' : 'none';

    if (view === 'preview') renderSectionPreview();
    if (view === 'json') renderSectionJson();
  }

  function renderTopics(filter = '') {
    const list = document.getElementById('topic-tree-list');
    if (!list) return;
    const q = filter.toLowerCase();

    function hasChildren(id) {
      return topics.some((t) => t.parentId === id);
    }

    function matchesSelfOrDescendant(id) {
      if (!q) return true;
      const node = topics.find((t) => t.id === id);
      if (!node) return false;
      const hay = `${node.title} ${getTopicPath(id)} ${node.desc}`.toLowerCase();
      if (hay.includes(q)) return true;
      return topics.filter((c) => c.parentId === id).some((c) => matchesSelfOrDescendant(c.id));
    }

    const rowsHtml = [];

    function renderBranch(parentId, depth) {
      topics
        .filter((t) => t.parentId === parentId)
        .forEach((t) => {
          if (!matchesSelfOrDescendant(t.id)) return;
          const active = t.id === selectedTopicId;
          const childrenExist = hasChildren(t.id);
          const isExpanded = Boolean(q) || expandedTopicIds.has(t.id);
          const indentPx = depth * 22;
          const depthLabel = depth === 0 ? 'root' : `subtopic · d${depth}`;

          const toggleHtml = childrenExist
            ? `<button type="button" class="topic-expand-btn" data-toggle-topic="${t.id}" aria-label="${isExpanded ? 'Collapse' : 'Expand'} ${escapeHtml(t.title)}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${isExpanded ? 90 : 0}deg);transition:transform 150ms;">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>`
            : `<span class="topic-expand-spacer">${depth > 0 ? '└' : '•'}</span>`;

          rowsHtml.push(`
            <div class="topic-tree-row" style="padding-left:${indentPx}px;">
              ${toggleHtml}
              <button type="button" class="topic-select-btn ${active ? 'active' : ''}" data-select-topic-id="${t.id}">
                <div style="min-width:0;">
                  <div class="topic-select-title">
                    <span>${escapeHtml(t.title)}</span>
                    <span class="topic-depth-tag">${depthLabel}</span>
                  </div>
                  <div class="topic-select-desc">${escapeHtml(t.desc)}</div>
                </div>
                <span class="badge badge-neutral mono">${t.count}</span>
              </button>
            </div>
          `);

          if (childrenExist && isExpanded) {
            renderBranch(t.id, depth + 1);
          }
        });
    }

    renderBranch(null, 0);

    if (!rowsHtml.length) {
      list.innerHTML = `<div style="padding:20px;text-align:center;font-size:0.85rem;color:var(--text-muted);border:1px dashed var(--border-default);border-radius:var(--radius-md);">No topics or subtopics match "${escapeHtml(filter)}".</div>`;
      return;
    }

    list.innerHTML = rowsHtml.join('');

    list.querySelectorAll('[data-toggle-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-topic');
        if (expandedTopicIds.has(id)) expandedTopicIds.delete(id);
        else expandedTopicIds.add(id);
        renderTopics(document.getElementById('topic-search-input').value.trim());
      });
    });

    list.querySelectorAll('[data-select-topic-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTopicId = btn.getAttribute('data-select-topic-id');
        updateSelectedTopicPill();
        renderTopics(document.getElementById('topic-search-input').value.trim());
      });
    });
  }

  function renderStudioTree() {
    const list = document.getElementById('studio-tree-list');
    if (!list) return;

    const roots = sections.filter((s) => !s.parent_section_id);
    let html = '';

    roots.forEach((root) => {
      const isRootActive = root.id === selectedSectionId;
      html += `
        <div class="section-tree-item ${isRootActive ? 'active' : ''}" data-sec-id="${root.id}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(root.title)}</span>
          <span class="badge badge-neutral mono" style="font-size:0.68rem;padding:1px 7px;">${root.contents.length}</span>
        </div>
      `;

      const subs = sections.filter((s) => s.parent_section_id === root.id);
      subs.forEach((sub) => {
        const isSubActive = sub.id === selectedSectionId;
        html += `
          <div class="section-tree-item section-tree-item--sub ${isSubActive ? 'active' : ''}" data-sec-id="${sub.id}">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">↳ ${escapeHtml(sub.title)}</span>
            <span class="badge badge-neutral mono" style="font-size:0.68rem;padding:1px 7px;">${sub.contents.length}</span>
          </div>
        `;
      });
    });

    list.innerHTML = html;
    list.querySelectorAll('[data-sec-id]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedSectionId = el.getAttribute('data-sec-id');
        renderStudioTree();
        renderActiveSection();
      });
    });
  }

  function renderMiniGridMap(grids) {
    const colCount = Math.max(...grids.map((r) => r.length), 1);
    const areas = grids.map((row) => `'${row.map((i) => `m${i}`).join(' ')}'`).join(' ');
    const unique = [];
    grids.forEach((r) => r.forEach((i) => { if (!unique.includes(i)) unique.push(i); }));

    const cells = unique
      .map((i) => `<div class="grid-mini-cell" style="grid-area:m${i};">${i}</div>`)
      .join('');

    return `<div class="grid-mini-map" style="grid-template-columns:repeat(${colCount},1fr);grid-template-areas:${areas};">${cells}</div>`;
  }

  function renderBlockEditorBody(block, bIdx) {
    if (block.type === 'plain') {
      return `
        <div class="form-group">
          <label class="form-label">Rich Text Content (<code class="mono">data.content</code>)</label>
          ${renderRichTextEditor({
            idAttr: `data-plain-content="${bIdx}"`,
            value: block.data.content,
            placeholder: 'Write rich section content...',
          })}
        </div>
      `;
    }

    if (block.type === 'media') {
      const mType = block.data.type === 'video' ? 'video' : 'image';
      return `
        <div style="display:grid;grid-template-columns:160px 1fr;gap:12px;">
          <div class="form-group">
            <label class="form-label">Media Type</label>
            <select class="form-select" data-media-type="${bIdx}">
              <option value="image" ${mType === 'image' ? 'selected' : ''}>image</option>
              <option value="video" ${mType === 'video' ? 'selected' : ''}>video</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Media URL (<code class="mono">data.url</code>)</label>
            <input type="text" class="form-input mono" data-media-url="${bIdx}" value="${escapeHtml(block.data.url)}" placeholder="https://... or preset://closure-tree" />
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:0.78rem;color:var(--text-muted);">Quick sample assets:</span>
          <button type="button" class="filter-chip" data-media-preset="${bIdx}" data-preset-url="preset://closure-tree" data-preset-type="image">Closure Tree SVG</button>
          <button type="button" class="filter-chip" data-media-preset="${bIdx}" data-preset-url="preset://schema-erd" data-preset-type="image">Schema ERD SVG</button>
          <button type="button" class="filter-chip" data-media-preset="${bIdx}" data-preset-url="https://assets.dinoblogs.dev/section-walkthrough.mp4" data-preset-type="video">Sample Video</button>
        </div>
        <div class="form-group">
          <label class="form-label">Caption (<code class="mono">data.caption</code>)</label>
          <input type="text" class="form-input" data-media-caption="${bIdx}" value="${escapeHtml(block.data.caption)}" placeholder="Describe the diagram or video..." />
        </div>
        <div>
          <div class="outline-title" style="margin-bottom:6px;">Inline Preview</div>
          ${window.DinoContentRenderer.renderMedia(block.data)}
        </div>
      `;
    }

    if (block.type === 'grid') {
      const currentMatrixStr = JSON.stringify(block.data.grids);
      const presetsHtml = GRID_PRESETS.map((preset) => {
        const isActive = JSON.stringify(preset.grids) === currentMatrixStr;
        return `
          <button type="button" class="grid-preset-btn ${isActive ? 'active' : ''}" data-grid-preset="${bIdx}" data-preset-id="${preset.id}">
            ${renderMiniGridMap(preset.grids)}
            <span style="font-size:0.74rem;font-weight:700;color:var(--text-primary);">${preset.label}</span>
            <span class="mono" style="font-size:0.66rem;color:var(--text-muted);">${JSON.stringify(preset.grids)}</span>
          </button>
        `;
      }).join('');

      const slotsHtml = (block.data.data || [])
        .map((slotItem, sIdx) => {
          const isMedia = Object.prototype.hasOwnProperty.call(slotItem, 'url');
          return `
            <div class="grid-slot-editor">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <span class="badge badge-blue mono">Slot [${sIdx}]</span>
                <select class="form-select" style="width:160px;height:32px;font-size:0.78rem;" data-grid-slot-kind="${bIdx}-${sIdx}">
                  <option value="plain" ${!isMedia ? 'selected' : ''}>PlainContent</option>
                  <option value="media" ${isMedia ? 'selected' : ''}>MediaContent</option>
                </select>
              </div>
              ${
                isMedia
                  ? `
                    <div style="display:grid;grid-template-columns:130px 1fr;gap:8px;">
                      <select class="form-select" style="height:36px;font-size:0.82rem;" data-grid-slot-mtype="${bIdx}-${sIdx}">
                        <option value="image" ${slotItem.type !== 'video' ? 'selected' : ''}>image</option>
                        <option value="video" ${slotItem.type === 'video' ? 'selected' : ''}>video</option>
                      </select>
                      <input type="text" class="form-input mono" style="height:36px;font-size:0.82rem;" data-grid-slot-url="${bIdx}-${sIdx}" value="${escapeHtml(slotItem.url)}" placeholder="Media URL" />
                    </div>
                    <input type="text" class="form-input" style="height:36px;font-size:0.82rem;" data-grid-slot-caption="${bIdx}-${sIdx}" value="${escapeHtml(slotItem.caption || '')}" placeholder="Caption" />
                  `
                  : renderRichTextEditor({
                      idAttr: `data-grid-slot-text="${bIdx}-${sIdx}"`,
                      value: slotItem.content || '',
                      placeholder: 'Slot rich text...',
                      compact: true,
                    })
              }
            </div>
          `;
        })
        .join('');

      return `
        <div>
          <div class="form-label" style="margin-bottom:8px;">Grid Matrix (<code class="mono">data.grids: number[][]</code>)</div>
          <div class="grid-preset-row">${presetsHtml}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="form-label">Grid Cells (<code class="mono">data.data: (PlainContent | MediaContent)[]</code>)</div>
          ${slotsHtml}
        </div>
      `;
    }

    if (block.type === 'table') {
      const headers = block.data.headers || [];
      const rows = block.data.rows || [];

      const thHtml = headers
        .map(
          (h, cIdx) => `
          <th>
            <div style="display:flex;align-items:center;gap:4px;">
              <input type="text" class="table-cell-input mono" style="font-weight:700;" data-tbl-header="${bIdx}-${cIdx}" value="${escapeHtml(h)}" />
              ${headers.length > 1 ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:2px 6px;color:var(--text-muted);" data-tbl-del-col="${bIdx}-${cIdx}" title="Remove column">×</button>` : ''}
            </div>
          </th>
        `
        )
        .join('');

      const trHtml = rows
        .map(
          (row, rIdx) => `
          <tr>
            ${row
              .map(
                (cell, cIdx) => `
              <td>
                <input type="text" class="table-cell-input" data-tbl-cell="${bIdx}-${rIdx}-${cIdx}" value="${escapeHtml(cell)}" />
              </td>
            `
              )
              .join('')}
            <td style="width:44px;text-align:center;">
              <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 8px;color:var(--status-error);" data-tbl-del-row="${bIdx}-${rIdx}" title="Remove row">×</button>
            </td>
          </tr>
        `
        )
        .join('');

      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <span style="font-size:0.82rem;color:var(--text-secondary);">Edit headers and cells inline (<code class="mono">headers[]</code> &amp; <code class="mono">rows[][]</code>).</span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" data-tbl-add-col="${bIdx}">+ Column</button>
            <button type="button" class="btn btn-outline btn-sm" data-tbl-add-row="${bIdx}">+ Row</button>
          </div>
        </div>
        <div class="content-table-wrap">
          <table class="content-table">
            <thead>
              <tr>
                ${thHtml}
                <th style="width:44px;"></th>
              </tr>
            </thead>
            <tbody>${trHtml}</tbody>
          </table>
        </div>
      `;
    }

    return '';
  }

  function renderContentBlocks() {
    const sec = getSelectedSection();
    const container = document.getElementById('content-blocks-container');
    if (!container || !sec) return;
    normalizePositions(sec);

    if (!sec.contents.length) {
      container.innerHTML = `
        <div class="card" style="text-align:center;padding:36px 20px;">
          <h3 class="card-title" style="margin-bottom:6px;">No content blocks yet</h3>
          <p class="card-desc">Add a Plain Text, Media, Grid Layout, or Data Table block below to build this section.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = sec.contents
      .map(
        (block, bIdx) => `
        <article class="content-block-card">
          <div class="content-block-head">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge badge-blue mono">type: ${escapeHtml(block.type)}</span>
              <span class="mono" style="font-size:0.74rem;color:var(--text-muted);">position: ${bIdx}</span>
            </div>
            <div style="display:flex;align-items:center;gap:4px;">
              <button type="button" class="btn btn-ghost btn-sm" data-move-up="${bIdx}" ${bIdx === 0 ? 'disabled' : ''} title="Move up">↑</button>
              <button type="button" class="btn btn-ghost btn-sm" data-move-down="${bIdx}" ${bIdx === sec.contents.length - 1 ? 'disabled' : ''} title="Move down">↓</button>
              <button type="button" class="btn btn-ghost btn-sm" data-del-block="${bIdx}" style="color:var(--status-error);">Delete</button>
            </div>
          </div>
          <div class="content-block-body">
            ${renderBlockEditorBody(block, bIdx)}
          </div>
        </article>
      `
      )
      .join('');

    bindBlockEditorEvents(sec);
  }

  function bindBlockEditorEvents(sec) {
    const container = document.getElementById('content-blocks-container');

    // Move up / down / delete
    container.querySelectorAll('[data-move-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-move-up'));
        if (idx > 0) {
          [sec.contents[idx - 1], sec.contents[idx]] = [sec.contents[idx], sec.contents[idx - 1]];
          renderContentBlocks();
        }
      });
    });

    container.querySelectorAll('[data-move-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-move-down'));
        if (idx < sec.contents.length - 1) {
          [sec.contents[idx], sec.contents[idx + 1]] = [sec.contents[idx + 1], sec.contents[idx]];
          renderContentBlocks();
        }
      });
    });

    container.querySelectorAll('[data-del-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-del-block'));
        sec.contents.splice(idx, 1);
        renderStudioTree();
        renderContentBlocks();
        window.showDinoToast('Content block removed');
      });
    });

    // Rich text editors (plain blocks & grid plain slots)
    bindRichTextEditors(container, (editable) => {
      if (editable.hasAttribute('data-plain-content')) {
        const idx = Number(editable.getAttribute('data-plain-content'));
        sec.contents[idx].data.content = editable.innerHTML;
      } else if (editable.hasAttribute('data-grid-slot-text')) {
        const [bIdx, sIdx] = editable.getAttribute('data-grid-slot-text').split('-').map(Number);
        sec.contents[bIdx].data.data[sIdx].content = editable.innerHTML;
      }
    });

    // Media content
    container.querySelectorAll('[data-media-type]').forEach((el) => {
      el.addEventListener('change', () => {
        const idx = Number(el.getAttribute('data-media-type'));
        sec.contents[idx].data.type = el.value;
        renderContentBlocks();
      });
    });

    container.querySelectorAll('[data-media-url]').forEach((el) => {
      el.addEventListener('change', () => {
        const idx = Number(el.getAttribute('data-media-url'));
        sec.contents[idx].data.url = el.value.trim();
        renderContentBlocks();
      });
    });

    container.querySelectorAll('[data-media-caption]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.getAttribute('data-media-caption'));
        sec.contents[idx].data.caption = el.value;
      });
    });

    container.querySelectorAll('[data-media-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-media-preset'));
        sec.contents[idx].data.url = btn.getAttribute('data-preset-url');
        sec.contents[idx].data.type = btn.getAttribute('data-preset-type');
        renderContentBlocks();
      });
    });

    // Grid presets & slot editors
    container.querySelectorAll('[data-grid-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-grid-preset'));
        const preset = GRID_PRESETS.find((p) => p.id === btn.getAttribute('data-preset-id'));
        if (!preset) return;
        const block = sec.contents[idx];
        block.data.grids = preset.grids.map((r) => r.slice());
        while (block.data.data.length < preset.slots) {
          block.data.data.push({ content: `Slot ${block.data.data.length} explanation...` });
        }
        block.data.data = block.data.data.slice(0, preset.slots);
        renderContentBlocks();
      });
    });

    container.querySelectorAll('[data-grid-slot-kind]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const [bIdx, sIdx] = sel.getAttribute('data-grid-slot-kind').split('-').map(Number);
        if (sel.value === 'media') {
          sec.contents[bIdx].data.data[sIdx] = {
            url: 'preset://grid-matrix',
            type: 'image',
            caption: `Grid slot ${sIdx} visual`,
          };
        } else {
          sec.contents[bIdx].data.data[sIdx] = {
            content: `Slot ${sIdx} narrative text...`,
          };
        }
        renderContentBlocks();
      });
    });

    // Grid text slots handled by bindRichTextEditors above

    container.querySelectorAll('[data-grid-slot-mtype]').forEach((el) => {
      el.addEventListener('change', () => {
        const [bIdx, sIdx] = el.getAttribute('data-grid-slot-mtype').split('-').map(Number);
        sec.contents[bIdx].data.data[sIdx].type = el.value;
      });
    });

    container.querySelectorAll('[data-grid-slot-url]').forEach((el) => {
      el.addEventListener('input', () => {
        const [bIdx, sIdx] = el.getAttribute('data-grid-slot-url').split('-').map(Number);
        sec.contents[bIdx].data.data[sIdx].url = el.value;
      });
    });

    container.querySelectorAll('[data-grid-slot-caption]').forEach((el) => {
      el.addEventListener('input', () => {
        const [bIdx, sIdx] = el.getAttribute('data-grid-slot-caption').split('-').map(Number);
        sec.contents[bIdx].data.data[sIdx].caption = el.value;
      });
    });

    // Table editors
    container.querySelectorAll('[data-tbl-header]').forEach((el) => {
      el.addEventListener('input', () => {
        const [bIdx, cIdx] = el.getAttribute('data-tbl-header').split('-').map(Number);
        sec.contents[bIdx].data.headers[cIdx] = el.value;
      });
    });

    container.querySelectorAll('[data-tbl-cell]').forEach((el) => {
      el.addEventListener('input', () => {
        const [bIdx, rIdx, cIdx] = el.getAttribute('data-tbl-cell').split('-').map(Number);
        sec.contents[bIdx].data.rows[rIdx][cIdx] = el.value;
      });
    });

    container.querySelectorAll('[data-tbl-add-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bIdx = Number(btn.getAttribute('data-tbl-add-col'));
        const tbl = sec.contents[bIdx].data;
        tbl.headers.push(`Column ${tbl.headers.length + 1}`);
        tbl.rows.forEach((r) => r.push('—'));
        renderContentBlocks();
      });
    });

    container.querySelectorAll('[data-tbl-add-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bIdx = Number(btn.getAttribute('data-tbl-add-row'));
        const tbl = sec.contents[bIdx].data;
        tbl.rows.push(tbl.headers.map(() => 'New value'));
        renderContentBlocks();
      });
    });

    container.querySelectorAll('[data-tbl-del-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [bIdx, cIdx] = btn.getAttribute('data-tbl-del-col').split('-').map(Number);
        const tbl = sec.contents[bIdx].data;
        tbl.headers.splice(cIdx, 1);
        tbl.rows.forEach((r) => r.splice(cIdx, 1));
        renderContentBlocks();
      });
    });

    container.querySelectorAll('[data-tbl-del-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [bIdx, rIdx] = btn.getAttribute('data-tbl-del-row').split('-').map(Number);
        sec.contents[bIdx].data.rows.splice(rIdx, 1);
        renderContentBlocks();
      });
    });
  }

  function renderSectionPreview() {
    const sec = getSelectedSection();
    if (!sec) return;
    document.getElementById('preview-section-title').textContent = sec.title;
    const container = document.getElementById('preview-section-blocks');
    container.innerHTML = sec.contents
      .map((block) => renderContentBlock(block, { withInspectorBadge: false }))
      .join('');
  }

  function renderSectionJson() {
    const sec = getSelectedSection();
    if (!sec) return;
    normalizePositions(sec);
    const payload = {
      section: {
        title: sec.title,
        position: sec.position,
        parent_section_id: sec.parent_section_id,
      },
      contents: sec.contents.map((c) => ({
        position: c.position,
        type: c.type,
        data: c.data,
      })),
    };
    document.getElementById('studio-json-output').textContent = JSON.stringify(payload, null, 2);
  }

  function renderActiveSection() {
    const sec = getSelectedSection();
    if (!sec) return;

    const pos = sections.indexOf(sec);
    sec.position = pos;
    document.getElementById('active-node-badge').textContent = sec.parent_section_id
      ? `Subsection • parent: ${sec.parent_section_id} • position: ${pos}`
      : `Root Section • position: ${pos}`;

    document.getElementById('sec-title-input').value = sec.title;
    renderContentBlocks();
    if (studioView === 'preview') renderSectionPreview();
    if (studioView === 'json') renderSectionJson();
  }

  function addContentBlock(type) {
    const sec = getSelectedSection();
    if (!sec) return;

    let data = {};
    if (type === 'plain') {
      data = { content: 'Write your paragraph or technical explanation here...' };
    } else if (type === 'media') {
      data = {
        url: 'preset://closure-tree',
        type: 'image',
        caption: 'New diagram or media asset',
      };
    } else if (type === 'grid') {
      data = {
        grids: [[0, 1]],
        data: [
          { content: 'Left column explanation or takeaway.' },
          { url: 'preset://grid-matrix', type: 'image', caption: 'Right column visual' },
        ],
      };
    } else if (type === 'table') {
      data = {
        headers: ['Property', 'Value', 'Notes'],
        rows: [
          ['type', 'table', 'Rendered as responsive editorial table'],
          ['position', String(sec.contents.length), 'Ordered inside section'],
        ],
      };
    }

    sec.contents.push({
      id: `c-${Date.now()}`,
      position: sec.contents.length,
      type,
      data,
    });

    renderStudioTree();
    renderContentBlocks();
    window.showDinoToast(`Added "${type}" content block`, 'success');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('title')) {
      document.getElementById('blog-title-input').value = params.get('title');
    }
    if (params.get('topic')) {
      const requested = params.get('topic').toLowerCase();
      const match = topics.find((t) => getTopicPath(t.id).toLowerCase() === requested);
      if (match) selectedTopicId = match.id;
    }
    updateSelectedTopicPill();
    renderParentTopicOptions();
    if (params.get('step')) {
      const s = Number(params.get('step'));
      if ([1, 2, 3].includes(s)) setStep(s);
    }

    document.querySelectorAll('.step-pill').forEach((pill) => {
      pill.addEventListener('click', () => setStep(Number(pill.getAttribute('data-step'))));
    });
    document.querySelectorAll('[data-goto-step]').forEach((btn) => {
      btn.addEventListener('click', () => setStep(Number(btn.getAttribute('data-goto-step'))));
    });

    document.querySelectorAll('[data-studio-view]').forEach((btn) => {
      btn.addEventListener('click', () => setStudioView(btn.getAttribute('data-studio-view')));
    });

    document.getElementById('topic-search-input').addEventListener('input', (e) => {
      renderTopics(e.target.value.trim());
    });

    document.getElementById('create-topic-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const parentId = document.getElementById('new-topic-parent').value || null;
      const title = document.getElementById('new-topic-title').value.trim();
      const desc = document.getElementById('new-topic-desc').value.trim() || 'Custom user-created topic';
      if (!title) return;

      const newId = `t-${Date.now()}`;
      topics.push({ id: newId, parentId, title, desc, count: 0 });
      if (parentId) expandedTopicIds.add(parentId);
      selectedTopicId = newId;
      updateSelectedTopicPill();
      renderParentTopicOptions();
      document.getElementById('new-topic-title').value = '';
      document.getElementById('new-topic-desc').value = '';
      renderTopics(document.getElementById('topic-search-input').value.trim());
      window.showDinoToast(`Created and selected "${getTopicPath(newId)}"`, 'success');
    });

    document.getElementById('sec-title-input').addEventListener('input', (e) => {
      const sec = getSelectedSection();
      sec.title = e.target.value;
      renderStudioTree();
    });

    document.querySelectorAll('[data-add-content]').forEach((btn) => {
      btn.addEventListener('click', () => addContentBlock(btn.getAttribute('data-add-content')));
    });

    document.getElementById('studio-add-root-btn').addEventListener('click', () => {
      const rootCount = sections.filter((s) => !s.parent_section_id).length + 1;
      const newSec = {
        id: `sec-${Date.now()}`,
        parent_section_id: null,
        position: sections.length,
        title: `${rootCount}. New Section`,
        contents: [
          {
            id: `c-${Date.now()}`,
            position: 0,
            type: 'plain',
            data: { content: 'Start writing or add media, grid, and table blocks below.' },
          },
        ],
      };
      sections.push(newSec);
      selectedSectionId = newSec.id;
      renderStudioTree();
      renderActiveSection();
    });

    document.getElementById('studio-add-sub-btn').addEventListener('click', () => {
      const current = getSelectedSection();
      const parentId = current.parent_section_id || current.id;
      const subCount = sections.filter((s) => s.parent_section_id === parentId).length + 1;
      const newSub = {
        id: `sec-${Date.now()}`,
        parent_section_id: parentId,
        position: sections.length,
        title: `Subsection ${subCount}`,
        contents: [
          {
            id: `c-${Date.now()}`,
            position: 0,
            type: 'plain',
            data: { content: 'Nested subsection content.' },
          },
        ],
      };
      sections.push(newSub);
      selectedSectionId = newSub.id;
      renderStudioTree();
      renderActiveSection();
    });

    document.getElementById('studio-delete-node-btn').addEventListener('click', () => {
      if (sections.length <= 1) {
        window.showDinoToast('A blog must keep at least one section', 'error');
        return;
      }
      sections = sections.filter(
        (s) => s.id !== selectedSectionId && s.parent_section_id !== selectedSectionId
      );
      selectedSectionId = sections[0].id;
      renderStudioTree();
      renderActiveSection();
      window.showDinoToast('Section removed');
    });

    document.getElementById('save-draft-btn').addEventListener('click', () => {
      window.showDinoToast('Draft saved with all typed content blocks', 'success');
    });

    function handlePublish() {
      const title = document.getElementById('blog-title-input').value.trim();
      if (!title) {
        setStep(2);
        window.showDinoToast('Please enter a blog title before publishing', 'error');
        return;
      }
      window.showDinoToast(`Published "${title}" (${sections.length} sections)`, 'success');
    }

    document.getElementById('publish-blog-btn').addEventListener('click', handlePublish);
    document.getElementById('publish-blog-bottom-btn').addEventListener('click', handlePublish);

    renderTopics();
    renderStudioTree();
    renderActiveSection();
  });
})();
