/* ==========================================================================
   Dino Blogs — Shared Theme, Toast & Mobile Nav Controller
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'dino-blogs-theme';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const isDark = theme === 'dark';
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      const sun = btn.querySelector('.icon-sun');
      const moon = btn.querySelector('.icon-moon');
      if (sun && moon) {
        sun.style.display = isDark ? 'block' : 'none';
        moon.style.display = isDark ? 'none' : 'block';
      }
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    const initial = saved || 'light';
    applyTheme(initial);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
      });
    });
  }

  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Global toast helper for mock interactions
  let toastTimer = null;
  window.showDinoToast = function (message, variant = 'info') {
    let toast = document.getElementById('dino-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'dino-toast';
      toast.className = 'toast';
      toast.innerHTML = '<span class="toast-dot"></span><span class="toast-msg"></span>';
      document.body.appendChild(toast);
    }
    toast.className = `toast toast--${variant}`;
    toast.querySelector('.toast-msg').textContent = message;
    requestAnimationFrame(() => toast.classList.add('show'));

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  };

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
  });
})();
