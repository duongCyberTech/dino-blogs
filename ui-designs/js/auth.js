/* ==========================================================================
   Dino Blogs — Auth Pages (Login & Register) Validation & Interactivity
   Aligned with backend DTOs:
     - LoginRequestDto: email (valid email), password (non-empty)
     - RegisterDto: username (non-empty), email (valid email), password (min 8)
   ========================================================================== */

(function () {
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(`${inputId}-error`);
    if (!input || !errorEl) return;

    if (message) {
      input.classList.add('is-error');
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    } else {
      input.classList.remove('is-error');
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  }

  function initPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-toggle-password');
        const input = document.getElementById(targetId);
        if (!input) return;

        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
        const eyeOpen = btn.querySelector('.icon-eye-open');
        const eyeClosed = btn.querySelector('.icon-eye-closed');
        if (eyeOpen && eyeClosed) {
          eyeOpen.style.display = isHidden ? 'none' : 'block';
          eyeClosed.style.display = isHidden ? 'block' : 'none';
        }
      });
    });
  }

  function scorePassword(pwd) {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
    if (/\d/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd) || pwd.length >= 12) score += 1;
    return Math.max(1, score);
  }

  function initPasswordStrength() {
    const pwdInput = document.getElementById('register-password');
    const meter = document.getElementById('password-strength');
    if (!pwdInput || !meter) return;

    const bars = meter.querySelectorAll('.strength-bar');
    const textEl = document.getElementById('strength-text');

    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const classes = ['', 'level-weak', 'level-fair', 'level-good', 'level-strong'];

    pwdInput.addEventListener('input', () => {
      const val = pwdInput.value;
      const score = scorePassword(val);

      bars.forEach((bar, idx) => {
        bar.className = 'strength-bar';
        if (val && idx < score) {
          bar.classList.add(classes[score]);
        }
      });

      textEl.textContent = val ? labels[score] : 'Min 8 characters';
    });
  }

  function initLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;

    const emailInput = document.getElementById('login-email');
    const pwdInput = document.getElementById('login-password');

    emailInput.addEventListener('input', () => setFieldError('login-email', ''));
    pwdInput.addEventListener('input', () => setFieldError('login-password', ''));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const email = emailInput.value.trim().toLowerCase();
      const password = pwdInput.value;

      if (!email) {
        setFieldError('login-email', 'Email is required.');
        valid = false;
      } else if (!EMAIL_REGEX.test(email)) {
        setFieldError('login-email', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError('login-email', '');
      }

      if (!password) {
        setFieldError('login-password', 'Password is required.');
        valid = false;
      } else {
        setFieldError('login-password', '');
      }

      if (valid) {
        window.showDinoToast(`Signed in as ${email} (mock preview)`, 'success');
      }
    });
  }

  function initRegisterForm() {
    const form = document.getElementById('register-form');
    if (!form) return;

    const usernameInput = document.getElementById('register-username');
    const emailInput = document.getElementById('register-email');
    const pwdInput = document.getElementById('register-password');
    const confirmInput = document.getElementById('register-confirm');
    const termsCheckbox = document.getElementById('register-terms');

    [
      ['register-username', usernameInput],
      ['register-email', emailInput],
      ['register-password', pwdInput],
      ['register-confirm', confirmInput],
    ].forEach(([id, el]) => {
      el.addEventListener('input', () => setFieldError(id, ''));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const username = usernameInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const password = pwdInput.value;
      const confirm = confirmInput.value;

      if (!username) {
        setFieldError('register-username', 'Username is required.');
        valid = false;
      } else if (username.length < 3) {
        setFieldError('register-username', 'Username must be at least 3 characters.');
        valid = false;
      } else {
        setFieldError('register-username', '');
      }

      if (!email) {
        setFieldError('register-email', 'Email is required.');
        valid = false;
      } else if (!EMAIL_REGEX.test(email)) {
        setFieldError('register-email', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError('register-email', '');
      }

      if (!password) {
        setFieldError('register-password', 'Password is required.');
        valid = false;
      } else if (password.length < 8) {
        setFieldError('register-password', 'Password must be at least 8 characters.');
        valid = false;
      } else {
        setFieldError('register-password', '');
      }

      if (!confirm) {
        setFieldError('register-confirm', 'Please confirm your password.');
        valid = false;
      } else if (confirm !== password) {
        setFieldError('register-confirm', 'Passwords do not match.');
        valid = false;
      } else {
        setFieldError('register-confirm', '');
      }

      if (!termsCheckbox.checked) {
        window.showDinoToast('Please agree to the Terms & Privacy Policy.', 'error');
        valid = false;
      }

      if (valid) {
        window.showDinoToast(`Welcome to Dino Blogs, @${username}! (mock preview)`, 'success');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPasswordToggles();
    initPasswordStrength();
    initLoginForm();
    initRegisterForm();
  });
})();
