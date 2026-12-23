import { useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { BrandLogo } from './components/ui/BrandLogo';
import { ThemeToggle } from './components/ui/ThemeToggle';
import { Toast } from './components/ui/Toast';
import { BlogDetailPage } from './pages/BlogDetailPage';
import { BlogsPage } from './pages/BlogsPage';
import { CreateBlogPage } from './pages/CreateBlogPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { TopicDetailPage } from './pages/TopicDetailPage';
import { TopicsPage } from './pages/TopicsPage';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { hasSessionHint, logoutLocal, refreshSessionThunk } from './store/slices/authSlice';
import { showToast } from './store/slices/uiSlice';

function HomePlaceholder() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  async function handleRefresh() {
    const res = await dispatch(refreshSessionThunk());
    if (refreshSessionThunk.fulfilled.match(res)) {
      dispatch(showToast({ message: 'Session refreshed via HttpOnly cookie.', type: 'success' }));
    } else {
      dispatch(
        showToast({
          message: res.payload?.message ?? 'No active refresh session.',
          type: 'error',
        }),
      );
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-default)] bg-[var(--bg-nav)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <BrandLogo />
            <Link
              to="/blogs"
              className="rounded-[10px] px-3 py-1.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            >
              Blogs
            </Link>
            <Link
              to="/topics"
              className="rounded-[10px] px-3 py-1.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            >
              Topics
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="/login"
              className="rounded-[10px] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-[10px] bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-blue)]"
            >
              Start Writing
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent-text)]">
          Landing Page Pending
        </span>
        <h1 className="mb-3 text-3xl font-extrabold tracking-[-0.03em]">
          Welcome to Dino Blogs
        </h1>
        <p className="mb-8 text-[var(--text-secondary)]">
          {isAuthenticated && user
            ? `Signed in as ${user.username ? `@${user.username} (${user.email})` : user.email} · role: ${user.role}`
            : 'You are currently signed out. Use the Login or Register page to test authentication.'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-[10px] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)]"
              >
                Go to Login
              </Link>
              <Link
                to="/register"
                className="rounded-[10px] border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                Create Account
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/blogs"
                className="rounded-[10px] bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--accent-hover)]"
              >
                Explore Blogs
              </Link>
              <Link
                to="/topics"
                className="rounded-[10px] border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                Explore Topics
              </Link>
              <button
                type="button"
                onClick={handleRefresh}
                className="cursor-pointer rounded-[10px] border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                Refresh Token
              </button>
              <button
                type="button"
                onClick={() => {
                  dispatch(logoutLocal());
                  dispatch(showToast({ message: 'Cleared local session.', type: 'info' }));
                }}
                className="cursor-pointer rounded-[10px] border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-muted)]"
              >
                Clear Local Session
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

let didBootstrapAuth = false;

export function App() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (didBootstrapAuth) return;
    didBootstrapAuth = true;
    if (hasSessionHint()) {
      void dispatch(refreshSessionThunk());
    }
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePlaceholder />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/blogs/new" element={<CreateBlogPage />} />
        <Route path="/blogs/:id" element={<BlogDetailPage />} />
        <Route path="/topics" element={<TopicsPage />} />
        <Route path="/topics/:id" element={<TopicDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
    </BrowserRouter>
  );
}

export default App;
