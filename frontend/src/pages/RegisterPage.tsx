import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthSplitLayout } from '../components/auth/AuthSplitLayout';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { clearAuthError, registerThunk } from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const FEATURES = [
  'Structure long-form articles into ordered sections & subsections',
  'Curate nested Topic Trees that connect related knowledge',
  'Clean, fast, ad-free reading experience in Light & Dark modes',
];

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error: apiError } = useAppSelector((state) => state.auth);
  const isSubmitting = status === 'loading';

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    document.title = 'Create Account — Dino Blogs';
    dispatch(clearAuthError());
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  function validate(): { valid: boolean; normalizedUsername: string; normalizedEmail: string } {
    const nextErrors: FormErrors = {};
    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedUsername) {
      nextErrors.username = 'Username is required.';
    } else if (normalizedUsername.length < 3) {
      nextErrors.username = 'Username must be at least 3 characters.';
    } else if (normalizedUsername.length > 50) {
      nextErrors.username = 'Username must be at most 50 characters.';
    }

    if (!normalizedEmail) {
      nextErrors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);

    if (!acceptedTerms) {
      dispatch(
        showToast({ message: 'Please agree to the Terms & Privacy Policy.', type: 'error' }),
      );
      return { valid: false, normalizedUsername, normalizedEmail };
    }

    return {
      valid: Object.keys(nextErrors).length === 0,
      normalizedUsername,
      normalizedEmail,
    };
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { valid, normalizedUsername, normalizedEmail } = validate();
    if (!valid) return;

    const result = await dispatch(
      registerThunk({
        username: normalizedUsername,
        email: normalizedEmail,
        password,
      }),
    );

    if (registerThunk.fulfilled.match(result)) {
      dispatch(
        showToast({
          message: `Welcome to Dino Blogs, @${normalizedUsername}!`,
          type: 'success',
        }),
      );
      navigate('/');
    } else {
      const msg = result.payload?.message ?? 'Could not create account.';
      dispatch(showToast({ message: msg, type: 'error' }));
    }
  }

  return (
    <AuthSplitLayout
      kicker="Start Publishing"
      brandTitle={
        <>
          Share what you know with <span className="text-blue-400">editorial precision</span>.
        </>
      }
      brandDescription="Create your free writer account in seconds and start organizing your ideas into structured blogs and topic trees."
      brandExtra={
        <ul className="flex list-none flex-col gap-3.5">
          {FEATURES.map((text) => (
            <li key={text} className="flex items-start gap-3 text-[0.9375rem] text-surface-200">
              <span className="mt-0.5 inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border border-blue-500/40 bg-blue-600/22 text-blue-400">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      }
      footerLeft="Free for readers & writers"
      footerRight="dino-blogs"
    >
      <div className="mb-8">
        <h1 className="mb-2 text-[1.875rem] leading-[1.2] font-extrabold tracking-[-0.03em] text-[var(--text-primary)]">
          Create your account
        </h1>
        <p className="text-[0.9375rem] text-[var(--text-secondary)]">
          Join the Dino Blogs community to write and share knowledge.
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
        {/* Username */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-username"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Username
          </label>
          <input
            type="text"
            id="register-username"
            name="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errors.username) setErrors((prev) => ({ ...prev, username: undefined }));
              if (apiError) dispatch(clearAuthError());
            }}
            placeholder="e.g. minh_dev"
            autoComplete="username"
            required
            disabled={isSubmitting}
            className={`h-11 w-full rounded-[10px] border bg-[var(--bg-surface)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all duration-150 focus:outline-none disabled:opacity-60 ${
              errors.username
                ? 'border-[var(--status-error)] focus:shadow-[0_0_0_3px_rgba(220,38,38,0.16)]'
                : 'border-[var(--border-strong)] hover:border-obsidian-400 focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring)]'
            }`}
          />
          {errors.username && (
            <span className="text-[0.8125rem] text-[var(--status-error)]">{errors.username}</span>
          )}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-email"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Email address
          </label>
          <input
            type="email"
            id="register-email"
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

        {/* Password + Strength Meter */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-password"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Password
          </label>
          <PasswordInput
            id="register-password"
            name="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              if (apiError) dispatch(clearAuthError());
            }}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
            disabled={isSubmitting}
            hasError={Boolean(errors.password)}
          />
          <PasswordStrengthMeter password={password} />
          {errors.password && (
            <span className="text-[0.8125rem] text-[var(--status-error)]">{errors.password}</span>
          )}
        </div>

        {/* Confirm Password */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-confirm"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Confirm password
          </label>
          <PasswordInput
            id="register-confirm"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword) {
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            required
            disabled={isSubmitting}
            hasError={Boolean(errors.confirmPassword)}
          />
          {errors.confirmPassword && (
            <span className="text-[0.8125rem] text-[var(--status-error)]">
              {errors.confirmPassword}
            </span>
          )}
        </div>

        {/* Terms */}
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--text-secondary)] select-none">
          <input
            type="checkbox"
            id="register-terms"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            disabled={isSubmitting}
            className="h-4 w-4 cursor-pointer accent-[var(--accent-primary)]"
          />
          <span>I agree to the Dino Blogs Terms of Service and Privacy Policy</span>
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
              Creating Account...
            </>
          ) : (
            'Create Account'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-[0.9rem] text-[var(--text-secondary)]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[var(--accent-primary)] transition-colors duration-150 hover:text-[var(--accent-hover)] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
