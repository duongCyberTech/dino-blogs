import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'default' | 'light';
  size?: 'sm' | 'md';
  className?: string;
}

export function BrandLogo({ variant = 'default', size = 'md', className = '' }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 16 : 18;
  const markSize = size === 'sm' ? 'h-8 w-8' : 'h-[34px] w-[34px]';
  const textColor = variant === 'light' ? 'text-white' : 'text-[var(--text-primary)]';

  return (
    <Link
      to="/"
      aria-label="Dino Blogs Home"
      className={`inline-flex items-center gap-2.5 text-[1.125rem] font-extrabold tracking-[-0.03em] ${textColor} ${className}`}
    >
      <span
        className={`${markSize} inline-flex shrink-0 items-center justify-center rounded-[10px] bg-[var(--accent-primary)] text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)]`}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      </span>
      <span>Dino Blogs</span>
    </Link>
  );
}
