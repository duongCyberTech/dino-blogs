import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { hideToast } from '../../store/slices/uiSlice';

export function Toast() {
  const dispatch = useAppDispatch();
  const toast = useAppSelector((state) => state.ui.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      dispatch(hideToast());
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  const dotColor =
    toast.type === 'success'
      ? 'bg-[var(--status-success)]'
      : toast.type === 'error'
        ? 'bg-[var(--status-error)]'
        : 'bg-blue-500';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-6 bottom-6 z-[1000] flex items-center gap-2.5 rounded-[10px] border border-obsidian-700 bg-obsidian-950 px-[18px] py-3 text-[0.875rem] font-medium text-white shadow-[var(--shadow-lg)] transition-all duration-200"
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
      <span>{toast.message}</span>
    </div>
  );
}
