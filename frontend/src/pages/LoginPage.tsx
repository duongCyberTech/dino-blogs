import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthSplitLayout } from '../components/auth/AuthSplitLayout';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { clearAuthError, loginThunk } from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error: apiError } = useAppSelector((state) => state.auth);
  const isSubmitting = status === 'loading';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    document.title = 'Sign In — Dino Blogs';
    dispatch(clearAuthError());
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  function validate(): { valid: boolean; normalizedEmail: string } {
    const nextErrors: FormErrors = {};
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      nextErrors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, normalizedEmail };
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { valid, normalizedEmail } = validate();
    if (!valid) return;

    const result = await dispatch(
      loginThunk({
        email: normalizedEmail,
        password,
        rememberMe,
      }),
    );

    if (loginThunk.fulfilled.match(result)) {
      dispatch(showToast({ message: `Signed in as ${normalizedEmail}`, type: 'success' }));
      navigate('/topics');
    } else {
      const msg = result.payload?.message ?? 'Invalid email or password.';
      dispatch(showToast({ message: msg, type: 'error' }));
    }
  }

  return (
    <AuthSplitLayout
      kicker="Welcome Back"
      brandTitle={
        <>
          Continue building your <span className="text-blue-400">knowledge library</span>.
        </>
      }
      brandDescription="Pick up right where you left off — manage your drafts, organize topic trees, and explore new community guides."
      brandExtra={
        <div className="rounded-[16px] border border-obsidian-700 bg-obsidian-800/85 p-5">
          <p className="mb-4 text-[0.9375rem] leading-[1.6] text-surface-100">
            “Organizing my engineering notes into nested topics and sections turned scattered posts
            into a reference my whole team actually uses.”
          </p>
          <div className="flex items-center gap-2.5 text-[0.8125rem] text-obsidian-300">
            <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              MT
            </span>
            <div>
              <strong className="block text-white">Minh Tran</strong>
              <span className="font-mono">@minh.dev · 24 published guides</span>
            </div>
          </div>
        </div>
      }
      footerLeft="Blue · Black · White Design System"
      footerRight="v1.0"
    >
      <div className="mb-8">
        <h1 className="mb-2 text-[1.875rem] leading-[1.2] font-extrabold tracking-[-0.03em] text-[var(--text-primary)]">
          Sign in to Dino Blogs
        </h1>
        <p className="text-[0.9375rem] text-[var(--text-secondary)]">
          Enter your email and password to access your workspace.
        </p>
      </div>

      {apiError && (
        <div
          role="alert"
          className="mb-5 rounded-[10px] border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] px-3.5 py-2.5 text-sm text-[var(--status-error)]"
        >
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="text-sm font-semibold text-[var(--text-primary)]">
            Email address
          </label>
          <input
            type="email"
            id="login-email"
            name="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              if (apiError) dispatch(clearAuthError());
            }}
            placeholder="you@example.com"
            autoComplete="email"
            required
            disabled={isSubmitting}
            className={`h-11 w-full rounded-[10px] border bg-[var(--bg-surface)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all duration-150 focus:outline-none disabled:opacity-60 ${
              errors.email
                ? 'border-[var(--status-error)] focus:shadow-[0_0_0_3px_rgba(220,38,38,0.16)]'
                : 'border-[var(--border-strong)] hover:border-obsidian-400 focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring)]'
            }`}
          />
          {errors.email && (
            <span className="text-[0.8125rem] text-[var(--status-error)]">{errors.email}</span>
          )}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="login-password"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() =>
                dispatch(
                  showToast({
                    message: 'Password reset flow is pending Phase 2.',
                    type: 'info',
                  }),
                )
              }
              className="cursor-pointer text-sm font-semibold text-[var(--accent-primary)] transition-colors duration-150 hover:text-[var(--accent-hover)] hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              if (apiError) dispatch(clearAuthError());
            }}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            disabled={isSubmitting}
            hasError={Boolean(errors.password)}
          />
          {errors.password && (
            <span className="text-[0.8125rem] text-[var(--status-error)]">{errors.password}</span>
          )}
        </div>

        {/* Remember me */}
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--text-secondary)] select-none">
          <input
            type="checkbox"
            id="login-remember"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={isSubmitting}
            className="h-4 w-4 cursor-pointer accent-[var(--accent-primary)]"
          />
          <span>Keep me signed in on this device</span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[var(--accent-primary)] px-6 py-[13px] text-base font-semibold text-white transition-all duration-150 hover:-translate-y-px hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-blue)] active:translate-y-0 active:bg-[var(--accent-active)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] disabled:pointer-events-none disabled:opacity-65"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
              Signing In...
            </>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-[0.9rem] text-[var(--text-secondary)]">
        New to Dino Blogs?{' '}
        <Link
          to="/register"
          className="font-semibold text-[var(--accent-primary)] transition-colors duration-150 hover:text-[var(--accent-hover)] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
