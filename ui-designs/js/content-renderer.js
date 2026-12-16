/* ==========================================================================
   Dino Blogs — Shared Typed Content Renderer (plain | media | grid | table)
   Matches backend/src/feature/contents/contents.types.ts
   ========================================================================== */

(function () {
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderPresetSvg(presetKey) {
    if (presetKey === 'preset://closure-tree') {
      return `
        <svg width="100%" height="170" viewBox="0 0 360 170" fill="none" style="padding:14px;">
          <rect x="125" y="10" width="110" height="30" rx="7" fill="#2563EB" />
          <text x="180" y="29" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="11" font-weight="600">Root Section (d=0)</text>
          <line x1="180" y1="40" x2="88" y2="70" stroke="#60A5FA" stroke-width="1.6" />
          <line x1="180" y1="40" x2="272" y2="70" stroke="#60A5FA" stroke-width="1.6" />
          <rect x="28" y="70" width="120" height="28" rx="7" fill="#18181B" stroke="#3B82F6" />
          <text x="88" y="88" text-anchor="middle" fill="#DBEAFE" font-family="JetBrains Mono" font-size="10">Subsection 1.1</text>
          <rect x="212" y="70" width="120" height="28" rx="7" fill="#18181B" stroke="#3F3F46" />
          <text x="272" y="88" text-anchor="middle" fill="#A1A1AA" font-family="JetBrains Mono" font-size="10">Subsection 1.2</text>
          <line x1="88" y1="98" x2="88" y2="124" stroke="#60A5FA" stroke-width="1.6" />
          <rect x="18" y="124" width="140" height="28" rx="7" fill="#0B1938" stroke="#60A5FA" />
          <text x="88" y="142" text-anchor="middle" fill="#93C5FD" font-family="JetBrains Mono" font-size="10">contents[] • 4 types</text>
        </svg>
      `;
    }

    if (presetKey === 'preset://grid-matrix') {
      return `
        <svg width="100%" height="170" viewBox="0 0 340 170" fill="none" style="padding:14px;">
          <rect x="14" y="14" width="145" height="142" rx="8" fill="#0B1938" stroke="#3B82F6" stroke-width="1.5" />
          <text x="86" y="82" text-anchor="middle" fill="#93C5FD" font-family="JetBrains Mono" font-size="12" font-weight="700">slot [0]</text>
          <text x="86" y="100" text-anchor="middle" fill="#60A5FA" font-family="JetBrains Mono" font-size="10">row-span: 2</text>
          <rect x="172" y="14" width="154" height="65" rx="8" fill="#18181B" stroke="#3F3F46" stroke-width="1.5" />
          <text x="249" y="51" text-anchor="middle" fill="#E4E4E7" font-family="JetBrains Mono" font-size="11">slot [1] • Plain</text>
          <rect x="172" y="91" width="154" height="65" rx="8" fill="#18181B" stroke="#3F3F46" stroke-width="1.5" />
          <text x="249" y="128" text-anchor="middle" fill="#E4E4E7" font-family="JetBrains Mono" font-size="11">slot [2] • Plain</text>
        </svg>
      `;
    }

    if (presetKey === 'preset://schema-erd') {
      return `
        <svg width="100%" height="150" viewBox="0 0 360 150" fill="none" style="padding:12px;">
          <rect x="14" y="24" width="136" height="102" rx="8" fill="#18181B" stroke="#3F3F46" />
          <text x="82" y="46" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="11" font-weight="700">sections</text>
          <line x1="14" y1="56" x2="150" y2="56" stroke="#27272A" />
          <text x="26" y="76" fill="#A1A1AA" font-family="JetBrains Mono" font-size="10">id (uuid PK)</text>
          <text x="26" y="94" fill="#A1A1AA" font-family="JetBrains Mono" font-size="10">blog_id (FK)</text>
          <text x="26" y="112" fill="#A1A1AA" font-family="JetBrains Mono" font-size="10">position, title</text>

          <line x1="150" y1="75" x2="206" y2="75" stroke="#3B82F6" stroke-width="2" />
          <circle cx="206" cy="75" r="4" fill="#3B82F6" />

          <rect x="206" y="18" width="140" height="114" rx="8" fill="#0B1938" stroke="#3B82F6" />
          <text x="276" y="40" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="11" font-weight="700">contents</text>
          <line x1="206" y1="50" x2="346" y2="50" stroke="#1E3A8A" />
          <text x="218" y="69" fill="#93C5FD" font-family="JetBrains Mono" font-size="10">section_id (FK)</text>
          <text x="218" y="87" fill="#93C5FD" font-family="JetBrains Mono" font-size="10">position (int)</text>
          <text x="218" y="105" fill="#60A5FA" font-family="JetBrains Mono" font-size="10">type: enum(4)</text>
          <text x="218" y="122" fill="#DBEAFE" font-family="JetBrains Mono" font-size="10">data: jsonb</text>
        </svg>
      `;
    }

    return `
      <div style="padding:28px;text-align:center;">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#60A5FA" stroke-width="1.8" style="margin:0 auto 10px;">
          <rect x="3" y="3" width="18" height="18" rx="3"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <polyline points="21 15 16 10 5 21"></polyline>
        </svg>
        <div class="mono" style="font-size:0.75rem;color:#BFDBFE;">${escapeHtml(presetKey || 'Image asset preview')}</div>
      </div>
    `;
  }

  const ALLOWED_TAGS = new Set([
    'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S',
    'CODE', 'PRE', 'H3', 'H4', 'UL', 'OL', 'LI',
    'BLOCKQUOTE', 'A', 'DIV', 'SPAN',
  ]);

  function sanitizeRichHtml(html) {
    if (!html) return '';
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
    const root = doc.body.firstElementChild;
    if (!root) return '';

    function cleanNode(node) {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) return;
        if (child.nodeType !== Node.ELEMENT_NODE) {
          child.remove();
          return;
        }
        const tag = child.tagName.toUpperCase();
        if (!ALLOWED_TAGS.has(tag)) {
          if (tag === 'SCRIPT' || tag === 'STYLE') {
            child.remove();
          } else {
            cleanNode(child);
            while (child.firstChild) node.insertBefore(child.firstChild, child);
            child.remove();
          }
          return;
        }
        Array.from(child.attributes).forEach((attr) => {
          if (tag === 'A' && attr.name === 'href') {
            const val = attr.value.trim();
            if (!/^(https?:\/\/|#|\/)/i.test(val)) child.removeAttribute('href');
            else {
              child.setAttribute('target', '_blank');
              child.setAttribute('rel', 'noopener noreferrer');
            }
          } else {
            child.removeAttribute(attr.name);
          }
        });
        cleanNode(child);
      });
    }

    cleanNode(root);
    return root.innerHTML;
  }

  function renderPlain(data) {
    const raw = (data && data.content) || '';
    if (!raw.trim()) {
      return `<div class="rich-text-display"><p style="color:var(--text-muted);font-style:italic;">Empty text block</p></div>`;
    }

    if (/<[a-z][\s\S]*>/i.test(raw)) {
      return `<div class="rich-text-display">${sanitizeRichHtml(raw)}</div>`;
    }

    const paragraphs = raw
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('');

    return `<div class="rich-text-display">${paragraphs}</div>`;
  }

  function renderRichTextEditor(opts = {}) {
    const {
      idAttr = '',
      value = '',
      placeholder = 'Write formatted content...',
      compact = false,
    } = opts;

    const initialHtml = /<[a-z][\s\S]*>/i.test(value)
      ? sanitizeRichHtml(value)
      : value
          .split(/\n+/)
          .filter(Boolean)
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('');

    return `
      <div class="rte-shell ${compact ? 'rte-shell--compact' : ''}">
        <div class="rte-toolbar" role="toolbar" aria-label="Text formatting">
          <button type="button" class="rte-btn" data-rte-cmd="bold" title="Bold"><strong>B</strong></button>
          <button type="button" class="rte-btn" data-rte-cmd="italic" title="Italic"><em>I</em></button>
          <button type="button" class="rte-btn" data-rte-cmd="underline" title="Underline"><u>U</u></button>
          <button type="button" class="rte-btn mono" data-rte-cmd="code" title="Inline Code">&lt;/&gt;</button>
          <span class="rte-sep"></span>
          <button type="button" class="rte-btn" data-rte-cmd="h3" title="Subheading">H3</button>
          <button type="button" class="rte-btn" data-rte-cmd="ul" title="Bullet List">• List</button>
          <button type="button" class="rte-btn" data-rte-cmd="ol" title="Numbered List">1. List</button>
          <button type="button" class="rte-btn" data-rte-cmd="blockquote" title="Quote">“”</button>
          <span class="rte-sep"></span>
          <button type="button" class="rte-btn" data-rte-cmd="link" title="Insert Link">Link</button>
          <button type="button" class="rte-btn" data-rte-cmd="clear" title="Clear Formatting">Tx</button>
        </div>
        <div
          class="rte-editable"
          contenteditable="true"
          data-rte-editable="true"
          data-placeholder="${escapeHtml(placeholder)}"
          ${idAttr}
        >${initialHtml}</div>
      </div>
    `;
  }

  function bindRichTextEditors(rootEl, onChange) {
    if (!rootEl) return;

    rootEl.querySelectorAll('.rte-shell').forEach((shell) => {
      const editable = shell.querySelector('[data-rte-editable]');
      if (!editable) return;

      const emit = () => {
        if (typeof onChange === 'function') onChange(editable);
      };

      editable.addEventListener('input', emit);

      shell.querySelectorAll('[data-rte-cmd]').forEach((btn) => {
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', () => {
          editable.focus();
          const cmd = btn.getAttribute('data-rte-cmd');

          if (cmd === 'bold' || cmd === 'italic' || cmd === 'underline') {
            document.execCommand(cmd, false, null);
          } else if (cmd === 'ul') {
            document.execCommand('insertUnorderedList', false, null);
          } else if (cmd === 'ol') {
            document.execCommand('insertOrderedList', false, null);
          } else if (cmd === 'h3') {
            document.execCommand('formatBlock', false, 'H3');
          } else if (cmd === 'blockquote') {
            document.execCommand('formatBlock', false, 'BLOCKQUOTE');
          } else if (cmd === 'code') {
            const sel = window.getSelection();
            const text = sel && sel.toString();
            if (text) {
              document.execCommand('insertHTML', false, `<code>${escapeHtml(text)}</code>`);
            } else {
              document.execCommand('insertHTML', false, '<code>code</code>');
            }
          } else if (cmd === 'link') {
            const url = window.prompt('Enter link URL (https://...)', 'https://');
            if (url && /^(https?:\/\/|#|\/)/i.test(url.trim())) {
              document.execCommand('createLink', false, url.trim());
            }
          } else if (cmd === 'clear') {
            document.execCommand('removeFormat', false, null);
          }

          emit();
        });
      });
    });
  }

  function renderMedia(data) {
    const url = (data && data.url) || '';
    const mediaType = (data && data.type) === 'video' ? 'video' : 'image';
    const caption = (data && data.caption) || '';

    let stageHtml = '';
    if (mediaType === 'video') {
      stageHtml = `
        <div class="media-video-mock">
          <button type="button" class="video-play-btn" onclick="window.showDinoToast && window.showDinoToast('Playing video: ${escapeHtml(caption || url)}')" aria-label="Play video">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 4 20 12 6 20 6 4"></polygon>
            </svg>
          </button>
          <div style="font-weight:700;font-size:0.95rem;color:#FFFFFF;">${escapeHtml(caption || 'Embedded Video')}</div>
          <div class="mono" style="font-size:0.72rem;color:#93C5FD;">VIDEO • ${escapeHtml(url || 'https://assets.dinoblogs.dev/demo.mp4')}</div>
        </div>
      `;
    } else if (/^https?:\/\//i.test(url)) {
      stageHtml = `<img src="${escapeHtml(url)}" alt="${escapeHtml(caption || 'Section media')}" loading="lazy" />`;
    } else {
      stageHtml = renderPresetSvg(url);
    }

    return `
      <figure class="media-display-frame">
        <div class="media-display-stage">${stageHtml}</div>
        <figcaption class="media-display-caption">
          <span>${escapeHtml(caption || 'Untitled media asset')}</span>
          <span class="badge badge-neutral mono" style="font-size:0.68rem;">media:${mediaType}</span>
        </figcaption>
      </figure>
    `;
  }

  function renderTable(data) {
    const headers = Array.isArray(data && data.headers) ? data.headers : [];
    const rows = Array.isArray(data && data.rows) ? data.rows : [];

    const headHtml = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
    const bodyHtml = rows
      .map(
        (row) =>
          `<tr>${row.map((cell, idx) => `<td class="${idx === 0 ? 'mono' : ''}" style="${idx === 0 ? 'font-weight:600;color:var(--text-primary);' : ''}">${escapeHtml(cell)}</td>`).join('')}</tr>`
      )
      .join('');

    return `
      <div class="content-table-wrap">
        <table class="content-table">
          <thead><tr>${headHtml}</tr></thead>
          <tbody>${bodyHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderGrid(data) {
    const grids = Array.isArray(data && data.grids) && data.grids.length ? data.grids : [[0, 1]];
    const items = Array.isArray(data && data.data) ? data.data : [];

    const colCount = Math.max(...grids.map((r) => r.length), 1);
    const areasCss = grids
      .map((row) => `'${row.map((idx) => `c${idx}`).join(' ')}'`)
      .join(' ');

    // Find unique slot indices referenced in grids
    const uniqueIndices = [];
    grids.forEach((row) => {
      row.forEach((idx) => {
        if (!uniqueIndices.includes(idx)) uniqueIndices.push(idx);
      });
    });

    const cellsHtml = uniqueIndices
      .map((slotIdx) => {
        const cellItem = items[slotIdx] || { content: `Slot ${slotIdx}` };
        const isMedia = Object.prototype.hasOwnProperty.call(cellItem, 'url');
        const inner = isMedia ? renderMedia(cellItem) : renderPlain(cellItem);
        return `
          <div class="content-grid-cell ${isMedia ? 'content-grid-cell--media' : ''}" style="grid-area: c${slotIdx};">
            ${inner}
          </div>
        `;
      })
      .join('');

    return `
      <div class="content-grid-render" style="grid-template-columns: repeat(${colCount}, minmax(0, 1fr)); grid-auto-rows: minmax(0, auto); grid-template-areas: ${areasCss};">
        ${cellsHtml}
      </div>
    `;
  }

  function renderContentBlock(block, options = {}) {
    const showBadge = Boolean(options.withInspectorBadge);
    let inner = '';
    if (block.type === 'plain') inner = renderPlain(block.data);
    else if (block.type === 'media') inner = renderMedia(block.data);
    else if (block.type === 'grid') inner = renderGrid(block.data);
    else if (block.type === 'table') inner = renderTable(block.data);

    const badgeHtml = showBadge
      ? `<span class="badge badge-blue mono content-type-pill">type: ${escapeHtml(block.type)} • pos: ${block.position ?? 0}</span>`
      : '';

    return `<div class="reader-content-item">${badgeHtml}${inner}</div>`;
  }

  window.DinoContentRenderer = {
    escapeHtml,
    sanitizeRichHtml,
    renderPlain,
    renderMedia,
    renderGrid,
    renderTable,
    renderContentBlock,
    renderRichTextEditor,
    bindRichTextEditors,
  };
})();
