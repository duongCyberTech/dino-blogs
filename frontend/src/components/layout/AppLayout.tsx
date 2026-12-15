import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logoutLocal } from '../../store/slices/authSlice';
import { resetBlogsState } from '../../store/slices/blogsSlice';
import { resetTopicsState } from '../../store/slices/topicsSlice';
import { showToast } from '../../store/slices/uiSlice';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';

interface AppLayoutProps {
  children: ReactNode;
}

function getInitials(label: string): string {
  const cleaned = label.replace(/@.*/, '').trim();
  const parts = cleaned.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || 'DB';
}

export function AppLayout({ children }: AppLayoutProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayName = user?.username || user?.email?.split('@')[0] || 'User';
  const initials = getInitials(displayName);

  function handleLogout() {
    dispatch(logoutLocal());
    dispatch(resetBlogsState());
    dispatch(resetTopicsState());
    dispatch(showToast({ message: 'Signed out locally.', type: 'info' }));
    setMobileMenuOpen(false);
    navigate('/login');
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center rounded-[10px] px-3 py-1.5 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border-default)] bg-[var(--bg-nav)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <BrandLogo />
            <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/blogs" className={navLinkClass}>
                Blogs
              </NavLink>
              <NavLink to="/topics" className={navLinkClass}>
                Topics
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            {isAuthenticated && user ? (
              <>
                <div className="hidden items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] py-1 pl-1 pr-3 text-xs font-semibold text-[var(--text-primary)] sm:inline-flex">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-primary)] font-mono text-[11px] font-bold text-white">
                    {initials}
                  </span>
                  <span className="max-w-[140px] truncate">{displayName}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden cursor-pointer rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] md:inline-flex"
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  className="rounded-[10px] px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-[10px] bg-[var(--accent-primary)] px-3.5 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)]"
                >
                  Start Writing
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] md:hidden"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                {mobileMenuOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                Home
              </NavLink>
              <NavLink
                to="/blogs"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                Blogs
              </NavLink>
              <NavLink
                to="/topics"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                Topics
              </NavLink>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 cursor-pointer rounded-[10px] px-3 py-2 text-left text-sm font-semibold text-[var(--status-error)] hover:bg-[var(--bg-muted)]"
                >
                  Sign out ({displayName})
                </button>
              ) : (
                <div className="mt-2 flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-[10px] border border-[var(--border-strong)] px-3 py-2 text-center text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 rounded-[10px] bg-[var(--accent-primary)] px-3 py-2 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
