import { useEffect } from 'react';
import { create } from 'zustand';

const useToast = create<{ notice: { message: string } | null }>(() => ({
  notice: null,
}));

export function showToast(message: string) {
  useToast.setState({ notice: { message } });
}

export function Toast() {
  const notice = useToast((state) => state.notice);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => {
      if (useToast.getState().notice === notice) {
        useToast.setState({ notice: null });
      }
    }, 4500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-end"
      role="status"
      aria-atomic="true"
    >
      {notice && (
        <p
          key={notice.message}
          className="toast-enter max-w-sm rounded-lg bg-store-deep px-4 py-3 text-sm font-semibold text-white shadow-lg"
        >
          {notice.message}
        </p>
      )}
    </div>
  );
}
