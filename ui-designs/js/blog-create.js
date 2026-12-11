/* ==========================================================================
   Dino Blogs — 3-Step Blog Creation Studio Controller
   Topic Tree -> Blog Metadata -> Sections / Subsections + section.layout
   ========================================================================== */

(function () {
  let currentStep = 1;

  let topics = [
    { id: 't-1', path: 'Engineering / Databases', desc: 'PostgreSQL, Kysely migrations, indexing & closure tables', count: 14 },
    { id: 't-2', path: 'Architecture / Distributed Systems', desc: 'Caching, event streams, fault tolerance', count: 9 },
    { id: 't-3', path: 'Frontend / Architecture', desc: 'React state, layout engines, design systems', count: 11 },
    { id: 't-4', path: 'Security / Authentication', desc: 'JWT rotation, session revocation, OWASP', count: 7 },
    { id: 't-5', path: 'AI & Data / Retrieval', desc: 'Hybrid search, embeddings, evaluation', count: 6 },
  ];
  let selectedTopicPath = topics[0].path;

  let sections = [
    {
      id: 'node-1',
      parentId: null,
      title: '1. Architecture Overview',
      content:
        'Each blog is composed of ordered root sections and nested subsections linked through section_trees. Storing layout configuration inside section.layout keeps rendering flexible without schema churn.',
      assets: [
        { id: 'a-1', name: 'section-layout-diagram.svg', type: 'Diagram', caption: 'Fig 1. section.layout rendering pipeline' },
      ],
      layout: {
        preset: 'media-right',
        ratio: '60/40',
        mediaPlacement: 'right',
        showCaption: true,
      },
    },
    {
      id: 'node-2',
      parentId: 'node-1',
      title: '1.1 Storing Layout Metadata as JSON',
      content:
        'Because section.layout is stored as JSONB in PostgreSQL, new layout variants like gallery grids or callout comparisons can ship safely with backward-compatible defaults.',
      assets: [],
      layout: {
        preset: 'single',
        ratio: '60/40',
        mediaPlacement: 'none',
        showCaption: false,
      },
    },
    {
      id: 'node-3',
      parentId: null,
      title: '2. Handling Media Assets Cleanly',
      content:
        'Assets attached to a section carry explicit captions and alt text. When the reader renders a section, assets flow into the media slot defined by section.layout.preset.',
      assets: [
        { id: 'a-2', name: 'cdn-upload-flow.png', type: 'Image', caption: 'Fig 2. Presigned asset upload flow' },
      ],
      layout: {
        preset: 'media-left',
        ratio: '40/60',
        mediaPlacement: 'left',
        showCaption: true,
      },
    },
  ];
  let selectedNodeId = 'node-1';

  const PRESET_ASSETS = [
    { name: 'architecture-flow.svg', type: 'Diagram', caption: 'System architecture diagram' },
    { name: 'schema-erd.png', type: 'Image', caption: 'Entity relationship overview' },
    { name: 'query-benchmark.png', type: 'Chart', caption: 'p99 latency benchmark results' },
  ];

  function getSelectedNode() {
    return sections.find((s) => s.id === selectedNodeId) || sections[0];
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

  function renderTopics(filter = '') {
    const list = document.getElementById('topic-tree-list');
    if (!list) return;
    const q = filter.toLowerCase();
    const visible = topics.filter(
      (t) => t.path.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q)
    );

    list.innerHTML = visible
      .map((t) => {
        const active = t.path === selectedTopicPath;
        return `
          <button
            type="button"
            class="section-tree-item ${active ? 'active' : ''}"
            style="width:100%;text-align:left;padding:12px 14px;border:1px solid ${active ? 'var(--accent-primary)' : 'var(--border-default)'};"
            data-select-topic="${t.path}"
          >
            <div>
              <div class="mono" style="font-size:0.82rem;font-weight:700;color:${active ? 'var(--accent-text)' : 'var(--text-primary)'};">${t.path}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);font-weight:400;margin-top:2px;">${t.desc}</div>
            </div>
            <span class="badge badge-neutral mono">${t.count}</span>
          </button>
        `;
      })
      .join('');

    list.querySelectorAll('[data-select-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTopicPath = btn.getAttribute('data-select-topic');
        document.getElementById('selected-topic-pill').textContent = `Topic: ${selectedTopicPath}`;
        renderTopics(document.getElementById('topic-search-input').value.trim());
      });
    });
  }

  function renderStudioTree() {
    const list = document.getElementById('studio-tree-list');
    if (!list) return;

    const roots = sections.filter((s) => !s.parentId);
    let html = '';

    roots.forEach((root) => {
      const isRootActive = root.id === selectedNodeId;
      html += `
        <div class="section-tree-item ${isRootActive ? 'active' : ''}" data-node-id="${root.id}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${root.title}</span>
          <span class="mono" style="font-size:0.68rem;opacity:0.75;">${root.layout.preset}</span>
        </div>
      `;

      const subs = sections.filter((s) => s.parentId === root.id);
      subs.forEach((sub) => {
        const isSubActive = sub.id === selectedNodeId;
        html += `
          <div class="section-tree-item section-tree-item--sub ${isSubActive ? 'active' : ''}" data-node-id="${sub.id}">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">↳ ${sub.title}</span>
            <span class="mono" style="font-size:0.68rem;opacity:0.75;">${sub.layout.preset}</span>
          </div>
        `;
      });
    });

    list.innerHTML = html;
    list.querySelectorAll('[data-node-id]').forEach((el) => {
      el.addEventListener('click', () => {
        selectedNodeId = el.getAttribute('data-node-id');
        renderStudioTree();
        renderActiveNodeEditor();
      });
    });
  }

  function renderAssetsList(node) {
    const container = document.getElementById('sec-assets-list');
    if (!container) return;

    if (!node.assets.length) {
      container.innerHTML = `<div style="font-size:0.82rem;color:var(--text-muted);">No assets attached yet. Click "+ Attach Asset" to add a diagram or image.</div>`;
      return;
    }

    container.innerHTML = node.assets
      .map(
        (asset) => `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:var(--radius-sm);background:var(--bg-surface);border:1px solid var(--border-default);">
          <div style="min-width:0;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge badge-blue mono">${asset.type}</span>
              <strong class="mono" style="font-size:0.8rem;">${asset.name}</strong>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">${asset.caption}</div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-remove-asset="${asset.id}" style="color:var(--status-error);">Remove</button>
        </div>
      `
      )
      .join('');

    container.querySelectorAll('[data-remove-asset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-remove-asset');
        node.assets = node.assets.filter((a) => a.id !== id);
        renderAssetsList(node);
        renderLayoutPreview(node);
      });
    });
  }

  function renderLayoutPreview(node) {
    const jsonBox = document.getElementById('layout-json-output');
    const previewBox = document.getElementById('layout-live-preview');

    const payload = {
      preset: node.layout.preset,
      ratio: node.layout.ratio,
      mediaPlacement: node.layout.mediaPlacement,
      assetsCount: node.assets.length,
      showCaption: node.assets.length > 0,
    };

    if (jsonBox) jsonBox.textContent = JSON.stringify(payload, null, 2);

    if (previewBox) {
      const mediaSlot = node.assets.length
        ? `<div style="padding:14px;border-radius:8px;background:var(--black-900);color:#93C5FD;font-family:var(--font-mono);font-size:0.72rem;display:flex;align-items:center;justify-content:center;min-height:84px;text-align:center;">
            Asset: ${node.assets[0].name}
          </div>`
        : `<div style="padding:14px;border-radius:8px;border:1px dashed var(--border-strong);color:var(--text-muted);font-family:var(--font-mono);font-size:0.72rem;display:flex;align-items:center;justify-content:center;min-height:84px;">
            No asset attached
          </div>`;

      const textSlot = `
        <div>
          <div style="font-size:0.9rem;font-weight:700;margin-bottom:4px;">${node.title}</div>
          <p style="font-size:0.8rem;color:var(--text-secondary);line-height:1.55;">${node.content.slice(0, 145)}${node.content.length > 145 ? '...' : ''}</p>
        </div>
      `;

      const p = node.layout.preset;
      if (p === 'single') {
        previewBox.innerHTML = `<div class="layout-single">${textSlot}</div>`;
      } else if (p === 'media-left') {
        previewBox.innerHTML = `<div class="layout-media-left" style="gap:12px;">${mediaSlot}${textSlot}</div>`;
      } else if (p === 'media-top') {
        previewBox.innerHTML = `<div class="layout-media-top" style="gap:12px;">${mediaSlot}${textSlot}</div>`;
      } else if (p === 'two-col') {
        previewBox.innerHTML = `<div class="layout-two-col" style="gap:12px;">${textSlot}${mediaSlot}</div>`;
      } else {
        previewBox.innerHTML = `<div class="layout-media-right" style="gap:12px;">${textSlot}${mediaSlot}</div>`;
      }
    }
  }

  function renderActiveNodeEditor() {
    const node = getSelectedNode();
    if (!node) return;

    const badge = document.getElementById('active-node-badge');
    const pos = sections.indexOf(node) + 1;
    badge.textContent = node.parentId
      ? `Subsection • depth: 1 • position: ${pos}`
      : `Root Section • depth: 0 • position: ${pos}`;

    document.getElementById('sec-title-input').value = node.title;
    document.getElementById('sec-content-input').value = node.content;
    document.getElementById('layout-ratio-select').value = node.layout.ratio;

    document.querySelectorAll('.layout-option').forEach((opt) => {
      opt.classList.toggle('active', opt.getAttribute('data-layout') === node.layout.preset);
    });

    renderAssetsList(node);
    renderLayoutPreview(node);
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Check query params from Dashboard Quick Start
    const params = new URLSearchParams(window.location.search);
    if (params.get('title')) {
      document.getElementById('blog-title-input').value = params.get('title');
    }
    if (params.get('topic')) {
      selectedTopicPath = params.get('topic');
      document.getElementById('selected-topic-pill').textContent = `Topic: ${selectedTopicPath}`;
    }

    // Stepper navigation
    document.querySelectorAll('.step-pill').forEach((pill) => {
      pill.addEventListener('click', () => setStep(Number(pill.getAttribute('data-step'))));
    });
    document.querySelectorAll('[data-goto-step]').forEach((btn) => {
      btn.addEventListener('click', () => setStep(Number(btn.getAttribute('data-goto-step'))));
    });

    // Topic search & create topic
    document.getElementById('topic-search-input').addEventListener('input', (e) => {
      renderTopics(e.target.value.trim());
    });

    document.getElementById('create-topic-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const parent = document.getElementById('new-topic-parent').value;
      const title = document.getElementById('new-topic-title').value.trim();
      const desc = document.getElementById('new-topic-desc').value.trim() || 'Custom user-created topic';
      if (!title) return;

      const fullPath = parent ? `${parent} / ${title}` : title;
      topics.unshift({ id: `t-${Date.now()}`, path: fullPath, desc, count: 0 });
      selectedTopicPath = fullPath;
      document.getElementById('selected-topic-pill').textContent = `Topic: ${selectedTopicPath}`;
      document.getElementById('new-topic-title').value = '';
      document.getElementById('new-topic-desc').value = '';
      renderTopics();
      window.showDinoToast(`Created and selected topic "${fullPath}"`, 'success');
    });

    // Live edit section title & content
    document.getElementById('sec-title-input').addEventListener('input', (e) => {
      const node = getSelectedNode();
      node.title = e.target.value;
      renderStudioTree();
      renderLayoutPreview(node);
    });

    document.getElementById('sec-content-input').addEventListener('input', (e) => {
      const node = getSelectedNode();
      node.content = e.target.value;
      renderLayoutPreview(node);
    });

    // Attach mock asset
    document.getElementById('add-asset-btn').addEventListener('click', () => {
      const node = getSelectedNode();
      const pick = PRESET_ASSETS[node.assets.length % PRESET_ASSETS.length];
      node.assets.push({ id: `a-${Date.now()}`, ...pick });
      if (node.layout.preset === 'single') {
        node.layout.preset = 'media-right';
        node.layout.mediaPlacement = 'right';
      }
      renderActiveNodeEditor();
      renderStudioTree();
      window.showDinoToast(`Attached ${pick.name}`, 'success');
    });

    // Layout picker buttons
    document.querySelectorAll('.layout-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        const node = getSelectedNode();
        const preset = opt.getAttribute('data-layout');
        node.layout.preset = preset;
        node.layout.mediaPlacement =
          preset === 'single' ? 'none' : preset === 'media-left' ? 'left' : preset === 'media-top' ? 'top' : 'right';
        renderActiveNodeEditor();
        renderStudioTree();
      });
    });

    document.getElementById('layout-ratio-select').addEventListener('change', (e) => {
      const node = getSelectedNode();
      node.layout.ratio = e.target.value;
      renderLayoutPreview(node);
    });

    // Add root section / add subsection / delete node
    document.getElementById('studio-add-root-btn').addEventListener('click', () => {
      const rootCount = sections.filter((s) => !s.parentId).length + 1;
      const newNode = {
        id: `node-${Date.now()}`,
        parentId: null,
        title: `${rootCount}. New Section`,
        content: 'Write the main narrative for this section and attach supporting diagrams or images.',
        assets: [],
        layout: { preset: 'single', ratio: '60/40', mediaPlacement: 'none', showCaption: false },
      };
      sections.push(newNode);
      selectedNodeId = newNode.id;
      renderStudioTree();
      renderActiveNodeEditor();
    });

    document.getElementById('studio-add-sub-btn').addEventListener('click', () => {
      const current = getSelectedNode();
      const parentId = current.parentId || current.id;
      const subCount = sections.filter((s) => s.parentId === parentId).length + 1;
      const newSub = {
        id: `node-${Date.now()}`,
        parentId,
        title: `Subsection ${subCount}`,
        content: 'Add focused details, examples, or code explanations nested under the parent section.',
        assets: [],
        layout: { preset: 'single', ratio: '60/40', mediaPlacement: 'none', showCaption: false },
      };
      sections.push(newSub);
      selectedNodeId = newSub.id;
      renderStudioTree();
      renderActiveNodeEditor();
    });

    document.getElementById('studio-delete-node-btn').addEventListener('click', () => {
      if (sections.length <= 1) {
        window.showDinoToast('A blog must have at least one section', 'error');
        return;
      }
      sections = sections.filter((s) => s.id !== selectedNodeId && s.parentId !== selectedNodeId);
      selectedNodeId = sections[0].id;
      renderStudioTree();
      renderActiveNodeEditor();
      window.showDinoToast('Section removed');
    });

    // Save Draft & Publish
    document.getElementById('save-draft-btn').addEventListener('click', () => {
      window.showDinoToast('Draft saved with section.layout metadata', 'success');
    });

    function handlePublish() {
      const title = document.getElementById('blog-title-input').value.trim();
      if (!title) {
        setStep(2);
        window.showDinoToast('Please enter a blog title before publishing', 'error');
        return;
      }
      window.showDinoToast(`Published "${title}" under ${selectedTopicPath}`, 'success');
    }

    document.getElementById('publish-blog-btn').addEventListener('click', handlePublish);
    document.getElementById('publish-blog-bottom-btn').addEventListener('click', handlePublish);

    renderTopics();
    renderStudioTree();
    renderActiveNodeEditor();
  });
})();
