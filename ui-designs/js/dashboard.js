/* ==========================================================================
   Dino Blogs — User Dashboard Controller (Top Blogs Charts & Quick Draft)
   ========================================================================== */

(function () {
  const DATA_BY_RANGE = {
    '7d': {
      kpis: {
        reads: '12,480',
        readsDelta: '+9.2% vs prior 7d',
        likes: '1,024',
        likesDelta: '+8.4% like rate',
        comments: '168',
        commentsDelta: '24 new today',
      },
      blogs: [
        { title: 'Designing Closure Tables for Nested Topic Trees', topic: 'Engineering / Databases', reads: 4120, likes: 310, comments: 46 },
        { title: 'Refresh Token Rotation & Family Revocation in NestJS', topic: 'Security / Auth', reads: 3640, likes: 382, comments: 41 },
        { title: 'Why JSON-Driven Section Layouts Beat Rigid Templates', topic: 'Frontend / Architecture', reads: 2510, likes: 204, comments: 58 },
        { title: 'Optimizing Infinite Scroll with IntersectionObserver', topic: 'Frontend / Performance', reads: 1380, likes: 86, comments: 15 },
        { title: 'PostgreSQL Indexing Strategies for Read-Heavy Feeds', topic: 'Engineering / Databases', reads: 830, likes: 42, comments: 8 },
      ],
      trend: [
        { label: 'Mon', reads: 54, likes: 38, comments: 22 },
        { label: 'Tue', reads: 62, likes: 44, comments: 28 },
        { label: 'Wed', reads: 78, likes: 52, comments: 34 },
        { label: 'Thu', reads: 70, likes: 49, comments: 30 },
        { label: 'Fri', reads: 88, likes: 68, comments: 45 },
        { label: 'Sat', reads: 74, likes: 58, comments: 38 },
        { label: 'Sun', reads: 92, likes: 74, comments: 52 },
      ],
    },
    '30d': {
      kpis: {
        reads: '48,920',
        readsDelta: '+18.4% vs prior 30d',
        likes: '3,842',
        likesDelta: '+12.1% like rate',
        comments: '614',
        commentsDelta: '42 new this week',
      },
      blogs: [
        { title: 'Designing Closure Tables for Nested Topic Trees', topic: 'Engineering / Databases', reads: 14820, likes: 1140, comments: 142 },
        { title: 'Refresh Token Rotation & Family Revocation in NestJS', topic: 'Security / Auth', reads: 13180, likes: 1290, comments: 164 },
        { title: 'Why JSON-Driven Section Layouts Beat Rigid Templates', topic: 'Frontend / Architecture', reads: 10410, likes: 894, comments: 218 },
        { title: 'Optimizing Infinite Scroll with IntersectionObserver', topic: 'Frontend / Performance', reads: 6290, likes: 342, comments: 61 },
        { title: 'PostgreSQL Indexing Strategies for Read-Heavy Feeds', topic: 'Engineering / Databases', reads: 4220, likes: 176, comments: 29 },
      ],
      trend: [
        { label: 'W1', reads: 48, likes: 32, comments: 18 },
        { label: 'W2', reads: 64, likes: 45, comments: 26 },
        { label: 'W3', reads: 58, likes: 42, comments: 31 },
        { label: 'W4', reads: 79, likes: 60, comments: 40 },
        { label: 'W5', reads: 86, likes: 68, comments: 48 },
        { label: 'W6', reads: 95, likes: 78, comments: 56 },
      ],
    },
    '90d': {
      kpis: {
        reads: '142,600',
        readsDelta: '+34.6% vs prior quarter',
        likes: '11,420',
        likesDelta: '+19.8% like rate',
        comments: '1,890',
        commentsDelta: 'Avg 21/day',
      },
      blogs: [
        { title: 'Designing Closure Tables for Nested Topic Trees', topic: 'Engineering / Databases', reads: 44100, likes: 3420, comments: 412 },
        { title: 'Refresh Token Rotation & Family Revocation in NestJS', topic: 'Security / Auth', reads: 39400, likes: 3890, comments: 495 },
        { title: 'Why JSON-Driven Section Layouts Beat Rigid Templates', topic: 'Frontend / Architecture', reads: 29800, likes: 2410, comments: 640 },
        { title: 'Optimizing Infinite Scroll with IntersectionObserver', topic: 'Frontend / Performance', reads: 17200, likes: 1080, comments: 215 },
        { title: 'PostgreSQL Indexing Strategies for Read-Heavy Feeds', topic: 'Engineering / Databases', reads: 12100, likes: 620, comments: 128 },
      ],
      trend: [
        { label: 'Oct', reads: 42, likes: 28, comments: 16 },
        { label: 'Nov', reads: 66, likes: 48, comments: 30 },
        { label: 'Dec', reads: 94, likes: 76, comments: 58 },
      ],
    },
  };

  let activeRange = '30d';
  let activeMetric = 'reads';

  function formatNumber(n) {
    return n.toLocaleString('en-US');
  }

  function renderTopBlogsChart() {
    const container = document.getElementById('top-blogs-chart');
    if (!container) return;

    const dataset = DATA_BY_RANGE[activeRange].blogs.slice();
    dataset.sort((a, b) => b[activeMetric] - a[activeMetric]);
    const maxVal = Math.max(...dataset.map((b) => b[activeMetric]), 1);

    const fillClass =
      activeMetric === 'reads'
        ? ''
        : activeMetric === 'likes'
        ? 'chart-fill--ink'
        : 'chart-fill--soft';

    const unitLabel =
      activeMetric === 'reads' ? 'reads' : activeMetric === 'likes' ? 'likes' : 'comments';

    container.innerHTML = dataset
      .map((item, idx) => {
        const pct = Math.max(8, Math.round((item[activeMetric] / maxVal) * 100));
        return `
          <a href="./blog.html" class="chart-bar-item" title="Open ${item.title}">
            <div class="chart-bar-meta">
              <div class="chart-bar-title">
                <span class="chart-bar-rank">0${idx + 1}</span>
                <span>${item.title}</span>
              </div>
              <span class="chart-bar-val">${formatNumber(item[activeMetric])} ${unitLabel}</span>
            </div>
            <div class="chart-track">
              <div class="chart-fill ${fillClass}" style="width: ${pct}%"></div>
            </div>
          </a>
        `;
      })
      .join('');
  }

  function renderTrendSvg() {
    const svg = document.getElementById('trend-svg');
    if (!svg) return;

    const points = DATA_BY_RANGE[activeRange].trend;
    const width = 460;
    const height = 210;
    const padX = 28;
    const padY = 20;
    const chartH = height - padY * 2 - 22;
    const stepX = points.length > 1 ? (width - padX * 2) / (points.length - 1) : 0;

    function buildPath(key) {
      return points
        .map((p, i) => {
          const x = padX + i * stepX;
          const y = padY + chartH - (p[key] / 100) * chartH;
          return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(' ');
    }

    const readsPath = buildPath('reads');
    const likesPath = buildPath('likes');
    const commentsPath = buildPath('comments');
    const lastX = padX + (points.length - 1) * stepX;
    const baseLine = padY + chartH;
    const areaPath = `${readsPath} L ${lastX.toFixed(1)} ${baseLine} L ${padX} ${baseLine} Z`;

    const gridLines = [0.25, 0.5, 0.75, 1]
      .map((ratio) => {
        const y = padY + chartH - ratio * chartH;
        return `<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="var(--border-default)" stroke-dasharray="3 3" />`;
      })
      .join('');

    const labels = points
      .map((p, i) => {
        const x = padX + i * stepX;
        return `<text x="${x}" y="${height - 4}" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11">${p.label}</text>`;
      })
      .join('');

    const dots = points
      .map((p, i) => {
        const x = padX + i * stepX;
        const y = padY + chartH - (p.reads / 100) * chartH;
        return `<circle cx="${x}" cy="${y}" r="3.5" fill="var(--blue-600)" stroke="var(--bg-surface)" stroke-width="2" />`;
      })
      .join('');

    svg.innerHTML = `
      <defs>
        <linearGradient id="readsAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2563EB" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#2563EB" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#readsAreaGrad)" />
      <path d="${readsPath}" fill="none" stroke="var(--blue-600)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="${likesPath}" fill="none" stroke="var(--text-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="${commentsPath}" fill="none" stroke="var(--blue-300)" stroke-width="2" stroke-dasharray="5 3" stroke-linecap="round" stroke-linejoin="round" />
      ${dots}
      ${labels}
    `;
  }

  function updateKpis() {
    const k = DATA_BY_RANGE[activeRange].kpis;
    const set = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    set('kpi-reads', k.reads);
    set('kpi-reads-delta', k.readsDelta);
    set('kpi-likes', k.likes);
    set('kpi-likes-delta', k.likesDelta);
    set('kpi-comments', k.comments);
    set('kpi-comments-delta', k.commentsDelta);
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Time range switcher
    document.querySelectorAll('[data-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRange = btn.getAttribute('data-range');
        document.querySelectorAll('[data-range]').forEach((b) => b.classList.toggle('active', b === btn));
        updateKpis();
        renderTopBlogsChart();
        renderTrendSvg();
      });
    });

    // Metric switcher (Reads / Likes / Comments)
    document.querySelectorAll('[data-metric]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeMetric = btn.getAttribute('data-metric');
        document.querySelectorAll('[data-metric]').forEach((b) => b.classList.toggle('active', b === btn));
        renderTopBlogsChart();
      });
    });

    // Quick start blog form
    const form = document.getElementById('quick-create-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('quick-blog-title').value.trim();
        const topic = document.getElementById('quick-blog-topic').value;
        const params = new URLSearchParams({ title, topic });
        window.location.href = `./blog-create.html?${params.toString()}`;
      });
    }

    updateKpis();
    renderTopBlogsChart();
    renderTrendSvg();
  });
})();
