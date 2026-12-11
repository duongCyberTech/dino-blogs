interface PasswordStrengthMeterProps {
  password: string;
}

function scorePassword(pwd: string): number {
  if (!pwd) return 0;
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd) || pwd.length >= 12) score += 1;
  return Math.max(1, score);
}

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const;
const BAR_COLORS = [
  '',
  'bg-[var(--status-error)]',
  'bg-[var(--status-warning)]',
  'bg-blue-500',
  'bg-[var(--status-success)]',
] as const;

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const score = scorePassword(password);

  return (
    <div className="mt-1.5 flex flex-col gap-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5">
        {[0, 1, 2, 3].map((idx) => (
          <span
            key={idx}
            className={`h-1 rounded-full transition-colors duration-200 ${
              password && idx < score ? BAR_COLORS[score] : 'bg-[var(--border-default)]'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>Password strength</span>
        <span className="font-mono">{password ? LABELS[score] : 'Min 8 characters'}</span>
      </div>
    </div>
  );
}
