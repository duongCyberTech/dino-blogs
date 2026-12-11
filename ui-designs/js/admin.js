/* ==========================================================================
   Dino Blogs — Admin Dashboard & System Config Controller
   ========================================================================== */

(function () {
  const ADMIN_SERIES = {
    reads: [42, 48, 53, 49, 61, 68, 64, 72, 78, 74, 82, 88, 91, 96],
    blogs: [18, 24, 21, 29, 34, 28, 38, 42, 36, 48, 52, 44, 58, 62],
    users: [30, 34, 32, 41, 45, 50, 48, 55, 60, 58, 66, 70, 74, 80],
  };

  function renderAdminChart(metric) {
    const svg = document.getElementById('admin-activity-svg');
    if (!svg) return;

    const values = ADMIN_SERIES[metric] || ADMIN_SERIES.reads;
    const width = 540;
    const height = 210;
    const padX = 20;
    const padY = 16;
    const chartH = height - padY * 2 - 22;
    const barGap = 10;
    const barW = (width - padX * 2 - barGap * (values.length - 1)) / values.length;

    const bars = values
      .map((val, idx) => {
        const h = Math.max(8, (val / 100) * chartH);
        const x = padX + idx * (barW + barGap);
        const y = padY + chartH - h;
        const isLast = idx === values.length - 1;
        const fill = isLast ? 'var(--blue-600)' : 'var(--blue-400)';
        return `
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${fill}" opacity="${isLast ? '1' : '0.72'}" />
          <text x="${(x + barW / 2).toFixed(1)}" y="${height - 4}" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">D${idx + 1}</text>
        `;
      })
      .join('');

    const grid = [0.25, 0.5, 0.75, 1]
      .map((r) => {
        const y = padY + chartH - r * chartH;
        return `<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="var(--border-default)" stroke-dasharray="3 3" />`;
      })
      .join('');

    svg.innerHTML = `${grid}${bars}`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Admin Dashboard chart tabs
    const adminMetricBtns = document.querySelectorAll('[data-admin-metric]');
    if (adminMetricBtns.length) {
      adminMetricBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          adminMetricBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderAdminChart(btn.getAttribute('data-admin-metric'));
        });
      });
      renderAdminChart('reads');
    }

    // Export CSV button
    const exportBtn = document.getElementById('export-report-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        window.showDinoToast('Platform audit CSV generated', 'success');
      });
    }

    // Moderation queue Approve / Flag actions
    const modTable = document.getElementById('admin-moderation-tbody');
    if (modTable) {
      modTable.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mod-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-mod-action');
        const row = btn.closest('tr');
        const pill = row.querySelector('.status-pill');
        if (action === 'approve') {
          pill.className = 'badge badge-blue status-pill';
          pill.textContent = 'Approved';
          window.showDinoToast('Blog approved for public feed', 'success');
        } else {
          pill.className = 'badge badge-neutral status-pill';
          pill.style.color = 'var(--status-error)';
          pill.textContent = 'Flagged';
          window.showDinoToast('Blog flagged for author review', 'error');
        }
      });
    }

    // System Config: Category Filter Tabs
    const configTabs = document.querySelectorAll('[data-config-tab]');
    if (configTabs.length) {
      configTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const target = tab.getAttribute('data-config-tab');
          configTabs.forEach((t) => t.classList.toggle('active', t === tab));
          document.querySelectorAll('[data-config-section]').forEach((sec) => {
            const name = sec.getAttribute('data-config-section');
            sec.style.display = target === 'all' || target === name ? 'block' : 'none';
          });
        });
      });
    }

    // System Config: Dirty state tracking & Save/Reset
    const configForm = document.getElementById('system-config-form');
    const dirtyBar = document.getElementById('config-dirty-bar');

    function setDirty(isDirty) {
      if (dirtyBar) dirtyBar.classList.toggle('visible', isDirty);
    }

    if (configForm) {
      configForm.addEventListener('input', () => setDirty(true));
      configForm.addEventListener('change', () => setDirty(true));

      const saveHandler = () => {
        setDirty(false);
        window.showDinoToast('System configuration saved', 'success');
      };

      const resetHandler = () => {
        configForm.reset();
        setDirty(false);
        window.showDinoToast('Configuration reset to defaults');
      };

      const saveTop = document.getElementById('config-save-top');
      const saveBottom = document.getElementById('config-save-bottom');
      const resetTop = document.getElementById('config-reset-top');
      const discardBtn = document.getElementById('config-discard-btn');

      if (saveTop) saveTop.addEventListener('click', saveHandler);
      if (saveBottom) saveBottom.addEventListener('click', saveHandler);
      if (resetTop) resetTop.addEventListener('click', resetHandler);
      if (discardBtn) discardBtn.addEventListener('click', resetHandler);
    }
  });
})();
