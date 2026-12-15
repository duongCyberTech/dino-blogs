/* ==========================================================================
   Dino Blogs — Topic List Page & Create Topic Modal Interactivity
   Aligned with backend CreateTopicInput:
     - title: string (required)
     - content: string (required)
     - parent_topic_id: string | null
   ========================================================================== */

(function () {
  const CURRENT_USER = 'minh.chen';

  // Seed mock topics representing topics + topic_trees hierarchy
  let topics = [
    {
      id: 't-eng',
      title: 'Engineering',
      content:
        'Core software engineering guides covering backend services, API design, reliability, and production operations.',
      parent_topic_id: null,
      author: 'minh.chen',
      initials: 'MC',
      blogCount: 14,
      updatedAt: '2 days ago',
    },
    {
      id: 't-auth',
      title: 'Authentication & Security',
      content:
        'JWT access tokens, refresh token rotation families, password hashing with Argon2id, and role-based guards.',
      parent_topic_id: 't-eng',
      author: 'minh.chen',
      initials: 'MC',
      blogCount: 6,
      updatedAt: '5 hours ago',
    },
    {
      id: 't-jwt-rotation',
      title: 'Refresh Token Rotation',
      content:
        'Detecting replay attacks with token families, HttpOnly cookie transport, and automatic family revocation.',
      parent_topic_id: 't-auth',
      author: 'minh.chen',
      initials: 'MC',
      blogCount: 3,
      updatedAt: '2 hours ago',
    },
    {
      id: 't-pg',
      title: 'PostgreSQL & Migrations',
      content:
        'Schema modeling, Kysely query patterns, zero-downtime migrations, and indexing strategies for high-read apps.',
      parent_topic_id: 't-eng',
      author: 'an.vu',
      initials: 'AV',
      blogCount: 5,
      updatedAt: '3 days ago',
    },
    {
      id: 't-arch',
      title: 'System Architecture',
      content:
        'Structural patterns for scalable web applications, hierarchical data trees, caching layers, and service boundaries.',
      parent_topic_id: null,
      author: 'linh.nguyen',
      initials: 'LN',
      blogCount: 9,
      updatedAt: '1 day ago',
    },
    {
      id: 't-trees',
      title: 'Closure Tables & Trees',
      content:
        'Deep dives into modeling nested topic_trees and section_trees in relational databases with fast ancestor queries.',
      parent_topic_id: 't-arch',
      author: 'linh.nguyen',
      initials: 'LN',
      blogCount: 4,
      updatedAt: '1 day ago',
    },
    {
      id: 't-design',
      title: 'Design Systems',
      content:
        'Editorial typography, high-contrast Blue/Black/White token architecture, Tailwind CSS theming, and UI accessibility.',
      parent_topic_id: null,
      author: 'hana.pham',
      initials: 'HP',
      blogCount: 7,
      updatedAt: '4 days ago',
    },
    {
      id: 't-tokens',
      title: 'Color & Dark Mode Tokens',
      content:
        'Semantic CSS custom properties and Tailwind token mapping for effortless light and dark reading modes.',
      parent_topic_id: 't-design',
      author: 'minh.chen',
      initials: 'MC',
      blogCount: 3,
      updatedAt: '6 hours ago',
    },
    {
      id: 't-ai',
      title: 'AI & Data',
      content:
        'Hybrid keyword + vector search, knowledge indexing, and practical LLM workflows for technical documentation.',
      parent_topic_id: null,
      author: 'khoa.le',
      initials: 'KL',
      blogCount: 5,
      updatedAt: '5 days ago',
    },
  ];

  let activeScope = 'all'; // 'all' | 'mine' | 'roots'
  let activeView = 'grid'; // 'grid' | 'tree'
  let searchQuery = '';

  // --- Hierarchy Helpers ---
  function getById(id) {
    return topics.find((t) => t.id === id) || null;
  }

  function getAncestors(topic) {
    const chain = [];
    let current = topic;
    const seen = new Set();
    while (current && current.parent_topic_id && !seen.has(current.parent_topic_id)) {
      seen.add(current.parent_topic_id);
      const parent = getById(current.parent_topic_id);
      if (!parent) break;
      chain.unshift(parent);
      current = parent;
    }
    return chain;
  }

  function getDepth(topic) {
    return getAncestors(topic).length;
  }

  function getRootTopic(topic) {
    const ancestors = getAncestors(topic);
    return ancestors.length ? ancestors[0] : topic;
  }

  function isRootOwner(topic) {
    const root = getRootTopic(topic);
    return Boolean(root && root.author === CURRENT_USER);
  }

  function getPathString(topic) {
    const ancestors = getAncestors(topic);
    if (!ancestors.length) return 'Root';
    return ancestors.map((a) => a.title).join(' / ');
  }

  function getChildren(topicId) {
    return topics.filter((t) => t.parent_topic_id === topicId);
  }

  function buildOrderedTreeList(sourceList) {
    const idsInSet = new Set(sourceList.map((t) => t.id));
    const result = [];

    function visit(parentId) {
      const children = sourceList.filter((t) => {
        if (parentId === null) {
          return !t.parent_topic_id || !idsInSet.has(t.parent_topic_id);
        }
        return t.parent_topic_id === parentId;
      });
      children.forEach((child) => {
        result.push(child);
        visit(child.id);
      });
    }

    visit(null);
    return result;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // --- Stats & Counts ---
  function updateStatsAndCounts() {
    const total = topics.length;
    const roots = topics.filter((t) => !t.parent_topic_id).length;
    const subtopics = total - roots;
    const mine = topics.filter((t) => t.author === CURRENT_USER).length;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-roots').textContent = roots;
    document.getElementById('stat-subtopics').textContent = subtopics;
    document.getElementById('stat-mine').textContent = mine;

    document.getElementById('count-all').textContent = total;
    document.getElementById('count-mine').textContent = mine;
    document.getElementById('count-roots').textContent = roots;
  }

  // --- Filtered List ---
  function getFilteredTopics() {
    const q = searchQuery.trim().toLowerCase();
    return topics.filter((t) => {
      if (activeScope === 'mine' && t.author !== CURRENT_USER) return false;
      if (activeScope === 'roots' && t.parent_topic_id !== null) return false;
      if (!q) return true;
      const path = getPathString(t).toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q) ||
        t.author.toLowerCase().includes(q) ||
        path.includes(q)
      );
    });
  }

  // --- Render Topics (Grid or Tree) ---
  function renderTopics() {
    const container = document.getElementById('topics-container');
    if (!container) return;

    const filtered = getFilteredTopics();

    if (!filtered.length) {
      container.className = 'topics-grid';
      container.innerHTML = `
        <div class="topics-empty">
          <strong>No topics found</strong>
          <p>Try adjusting your search or filter, or create a new topic to organize your knowledge.</p>
          <button type="button" class="btn btn-primary btn-sm" data-open-modal>+ Create Topic</button>
        </div>
      `;
      bindDynamicButtons();
      return;
    }

    if (activeView === 'grid') {
      container.className = 'topics-grid';
      container.innerHTML = filtered
        .map((topic) => {
          const depth = getDepth(topic);
          const path = getPathString(topic);
          const children = getChildren(topic.id);
          const depthLabel = depth === 0 ? 'Root' : `Depth ${depth}`;
          const depthClass = depth === 0 ? 'topic-depth-pill topic-depth-pill--root' : 'topic-depth-pill';

          const subtopicHtml = children.length
            ? `<div class="topic-subtopics-row">
                ${children
                  .slice(0, 3)
                  .map((c) => `<span class="subtopic-chip">↳ ${escapeHtml(c.title)}</span>`)
                  .join('')}
                ${children.length > 3 ? `<span class="topic-depth-pill">+${children.length - 3} more</span>` : ''}
              </div>`
            : '';

          return `
            <article class="topic-card">
              <div>
                <div class="topic-card-top">
                  <span class="topic-path-crumb" title="${escapeHtml(path)}">${escapeHtml(path)}</span>
                  <span class="${depthClass}">${depthLabel}</span>
                </div>
                <h3 class="topic-card-title">${escapeHtml(topic.title)}</h3>
                <p class="topic-card-content">${escapeHtml(topic.content)}</p>
                ${subtopicHtml}
              </div>

              <div class="topic-card-footer">
                <div class="topic-meta-left">
                  <span class="avatar-circle ${topic.author === CURRENT_USER ? 'avatar-circle--blue' : ''}" style="width:24px;height:24px;font-size:0.68rem;">
                    ${escapeHtml(topic.initials)}
                  </span>
                  <span class="mono">${topic.blogCount} blogs</span>
                </div>
                <div class="topic-card-actions">
                  ${
                    isRootOwner(topic)
                      ? `<button
                          type="button"
                          class="btn btn-outline btn-xs"
                          data-add-subtopic="${topic.id}"
                          title="Create a subtopic under ${escapeHtml(topic.title)}"
                        >
                          + Subtopic
                        </button>`
                      : ''
                  }
                  <a href="./blogs.html" class="btn btn-ghost btn-xs">Blogs →</a>
                </div>
              </div>
            </article>
          `;
        })
        .join('');
    } else {
      const ordered = buildOrderedTreeList(filtered);
      container.className = 'topics-tree-card';
      container.innerHTML = ordered
        .map((topic) => {
          const depth = getDepth(topic);
          const indentPx = depth * 28;
          const depthLabel = depth === 0 ? 'Root' : `Depth ${depth}`;
          const depthClass = depth === 0 ? 'topic-depth-pill topic-depth-pill--root' : 'topic-depth-pill';

          return `
            <div class="tree-row">
              <div class="tree-row-main" style="padding-left: ${indentPx}px;">
                ${depth > 0 ? '<span class="tree-indent-guide">└─</span>' : ''}
                <div class="tree-row-title-wrap">
                  <div class="tree-row-title-line">
                    <span class="tree-row-title">${escapeHtml(topic.title)}</span>
                    <span class="${depthClass}">${depthLabel}</span>
                    <span class="badge badge-neutral mono">${topic.blogCount} blogs</span>
                  </div>
                  <p class="tree-row-desc">${escapeHtml(topic.content)}</p>
                </div>
              </div>

              <div class="tree-row-right">
                <span class="mono" style="font-size:0.75rem;color:var(--text-muted);">@${escapeHtml(topic.author)}</span>
                ${
                  isRootOwner(topic)
                    ? `<button
                        type="button"
                        class="btn btn-outline btn-xs"
                        data-add-subtopic="${topic.id}"
                        title="Create a subtopic under ${escapeHtml(topic.title)}"
                      >
                        + Subtopic
                      </button>`
                    : ''
                }
                <a href="./blogs.html" class="btn btn-ghost btn-xs">View →</a>
              </div>
            </div>
          `;
        })
        .join('');
    }

    bindDynamicButtons();
  }

  // --- Modal Logic ---
  const modalBackdrop = document.getElementById('create-topic-modal');
  const modalTitleEl = document.getElementById('create-topic-modal-title');
  const submitBtn = document.getElementById('create-topic-submit-btn');
  const form = document.getElementById('create-topic-form');
  const titleInput = document.getElementById('topic-title');
  const parentSelect = document.getElementById('topic-parent');
  const contentInput = document.getElementById('topic-content');
  const pathPreviewEl = document.getElementById('modal-path-preview');
  const depthBadgeEl = document.getElementById('modal-depth-badge');
  const titleCountEl = document.getElementById('title-char-count');

  function populateParentDropdown(selectedId = '') {
    const ownedTreeTopics = topics.filter((t) => isRootOwner(t));
    const ordered = buildOrderedTreeList(ownedTreeTopics);
    parentSelect.innerHTML = '<option value="">None (Create as Root Topic)</option>';
    ordered.forEach((t) => {
      const depth = getDepth(t);
      const prefix = depth > 0 ? `${'— '.repeat(depth)}` : '';
      const depthSuffix = depth > 0 ? ` (Depth ${depth})` : '';
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${prefix}${t.title}${depthSuffix}`;
      parentSelect.appendChild(opt);
    });
    const canSelectParent = selectedId && ownedTreeTopics.some((t) => t.id === selectedId);
    parentSelect.value = canSelectParent ? selectedId : '';
    updateModalPathPreview();
  }

  function updateModalPathPreview() {
    const parentId = parentSelect.value;
    const isSubtopic = Boolean(parentId);
    const rawTitle = titleInput.value.trim() || (isSubtopic ? 'New Subtopic' : 'New Topic');

    if (modalTitleEl) {
      modalTitleEl.textContent = isSubtopic ? 'Create Subtopic' : 'Create Topic';
    }
    if (submitBtn) {
      submitBtn.textContent = isSubtopic ? 'Create Subtopic' : 'Create Topic';
    }

    if (!parentId) {
      pathPreviewEl.innerHTML = `Root / <strong>${escapeHtml(rawTitle)}</strong>`;
      if (depthBadgeEl) depthBadgeEl.textContent = 'Root';
      return;
    }
    const parent = getById(parentId);
    if (!parent) {
      pathPreviewEl.innerHTML = `Root / <strong>${escapeHtml(rawTitle)}</strong>`;
      if (depthBadgeEl) depthBadgeEl.textContent = 'Root';
      return;
    }
    const chain = [...getAncestors(parent), parent].map((t) => escapeHtml(t.title)).join(' / ');
    pathPreviewEl.innerHTML = `${chain} / <strong>${escapeHtml(rawTitle)}</strong>`;
    if (depthBadgeEl) depthBadgeEl.textContent = `Depth ${getDepth(parent) + 1}`;
  }

  function setModalFieldError(fieldId, msg) {
    const input = document.getElementById(fieldId);
    const err = document.getElementById(`${fieldId}-error`);
    if (!input || !err) return;
    if (msg) {
      input.classList.add('is-error');
      err.textContent = msg;
      err.classList.add('visible');
    } else {
      input.classList.remove('is-error');
      err.textContent = '';
      err.classList.remove('visible');
    }
  }

  function openModal(preselectedParentId = '') {
    form.reset();
    setModalFieldError('topic-title', '');
    setModalFieldError('topic-content', '');
    titleCountEl.textContent = '0 / 80';
    populateParentDropdown(preselectedParentId);
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => titleInput.focus(), 80);
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function bindDynamicButtons() {
    document.querySelectorAll('[data-open-modal]').forEach((btn) => {
      btn.onclick = () => openModal('');
    });
    document.querySelectorAll('[data-add-subtopic]').forEach((btn) => {
      btn.onclick = () => openModal(btn.getAttribute('data-add-subtopic'));
    });
  }

  function initEvents() {
    // Scope tabs
    document.querySelectorAll('[data-scope-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-scope-tab]').forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        activeScope = tab.getAttribute('data-scope-tab');
        renderTopics();
      });
    });

    // View mode toggle
    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-view-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeView = btn.getAttribute('data-view-mode');
        renderTopics();
      });
    });

    // Search
    const searchInput = document.getElementById('topic-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderTopics();
      });
    }

    // Open / Close modal triggers
    document.getElementById('open-create-topic-btn').addEventListener('click', () => openModal(''));
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) {
        closeModal();
      }
    });

    // Live preview & validation clearing
    titleInput.addEventListener('input', () => {
      setModalFieldError('topic-title', '');
      titleCountEl.textContent = `${titleInput.value.length} / 80`;
      updateModalPathPreview();
    });
    parentSelect.addEventListener('change', updateModalPathPreview);
    contentInput.addEventListener('input', () => setModalFieldError('topic-content', ''));

    // Submit Create Topic
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const title = titleInput.value.trim();
      const content = contentInput.value.trim();
      const parentId = parentSelect.value || null;

      if (!title) {
        setModalFieldError('topic-title', 'Topic title is required.');
        valid = false;
      } else if (title.length < 2) {
        setModalFieldError('topic-title', 'Title must be at least 2 characters.');
        valid = false;
      }

      if (!content) {
        setModalFieldError('topic-content', 'Please enter a short description for this topic.');
        valid = false;
      } else if (content.length < 10) {
        setModalFieldError('topic-content', 'Description should be at least 10 characters.');
        valid = false;
      }

      if (!valid) return;

      const newTopic = {
        id: `t-${Date.now()}`,
        title,
        content,
        parent_topic_id: parentId,
        author: CURRENT_USER,
        initials: 'MC',
        blogCount: 0,
        updatedAt: 'Just now',
      };

      topics.unshift(newTopic);
      updateStatsAndCounts();
      renderTopics();
      closeModal();
      window.showDinoToast(
        parentId ? `Subtopic "${title}" created` : `Topic "${title}" created`,
        'success',
      );
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateStatsAndCounts();
    renderTopics();
    initEvents();
  });
})();
