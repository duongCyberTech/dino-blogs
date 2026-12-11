import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';

interface AuthSplitLayoutProps {
  kicker: string;
  brandTitle: ReactNode;
  brandDescription: string;
  brandExtra: ReactNode;
  footerLeft: string;
  footerRight: string;
  children: ReactNode;
}

export function AuthSplitLayout({
  kicker,
  brandTitle,
  brandDescription,
  brandExtra,
  footerLeft,
  footerRight,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[var(--bg-canvas)] lg:grid-cols-[1fr_1.05fr]">
      {/* Left Brand Panel (Always Obsidian Black + Royal Blue) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-obsidian-700 bg-obsidian-950 px-12 py-10 text-white lg:flex">
        <div className="auth-brand-pattern pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10">
          <BrandLogo variant="light" />
        </div>

        <div className="relative z-10 my-10 max-w-[440px]">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/35 bg-blue-600/18 px-3 py-[5px] font-mono text-xs text-blue-300">
            {kicker}
          </div>

          <h2 className="mb-4 text-[clamp(2rem,3.2vw,2.65rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-white">
            {brandTitle}
          </h2>

          <p className="mb-8 text-base leading-[1.65] text-obsidian-300">{brandDescription}</p>

          {brandExtra}
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-obsidian-700 pt-5 text-[0.8125rem] text-obsidian-400">
          <span>{footerLeft}</span>
          <span className="font-mono">{footerRight}</span>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-col justify-between bg-[var(--bg-canvas)] px-6 py-6 sm:px-10 sm:py-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--accent-primary)]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Home
          </Link>

          <BrandLogo size="sm" className="lg:hidden" />

          <ThemeToggle />
        </div>

        <div className="mx-auto my-8 w-full max-w-[420px]">{children}</div>

        <div className="text-center text-[0.8rem] text-[var(--text-muted)]">
          © 2026 Dino Blogs · Knowledge Sharing Platform
        </div>
      </main>
    </div>
  );
}
