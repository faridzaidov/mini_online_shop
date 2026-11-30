import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../shared/auth/auth-store';
import { focusClass } from '../shared/ui/ui-classes';
import { ConfirmDialog } from '../shared/ui/confirm-dialog';
import { Link } from '@tanstack/react-router';
import { ThemeToggle } from '../shared/theme/theme-toggle';

export function AccountMenu({ onOpen }: { onOpen?: () => void }) {
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!session) return null;

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Hesab menyusu"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => {
          onOpen?.();
          setOpen((value) => !value);
        }}
        className={`${focusClass} grid size-10 place-items-center rounded-lg border border-store-line bg-store-surface text-store-ink hover:bg-store-filters`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c.5-3.4 3.2-5.5 7-5.5s6.5 2.1 7 5.5" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          className="menu-enter absolute right-0 z-50 mt-2 grid w-72 max-w-[calc(100vw-40px)] origin-top-right gap-3 rounded-xl border border-store-line bg-store-surface p-4 shadow-lg sm:w-80"
        >
          <p className="break-all text-sm text-store-muted">
            {session.user.email}
          </p>
          <div className="flex items-center justify-between rounded-lg px-3 py-1 text-sm">
            <span>Qaranlıq rejim</span>
            <ThemeToggle />
          </div>
          {session.user.role === 'ADMIN' &&
            window.location.pathname.startsWith('/admin') && (
              <Link
                to="/"
                role="menuitem"
                className={`${focusClass} flex min-h-10 items-center rounded-lg px-3 text-sm hover:bg-store-filters`}
                onClick={() => setOpen(false)}
              >
                Mağazaya qayıt
              </Link>
            )}
          {session.user.role === 'ADMIN' &&
            !window.location.pathname.startsWith('/admin') && (
              <Link
                to="/admin"
                role="menuitem"
                className={`${focusClass} flex min-h-10 items-center rounded-lg px-3 text-sm hover:bg-store-filters`}
                onClick={() => setOpen(false)}
              >
                Admin panelinə keç
              </Link>
            )}
          {session.user.role !== 'ADMIN' && (
            <Link
              to="/"
              role="menuitem"
              className={`${focusClass} flex min-h-10 items-center rounded-lg px-3 text-sm hover:bg-store-filters`}
              onClick={() => setOpen(false)}
            >
              Mağazaya qayıt
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            className={`${focusClass} min-h-10 rounded-lg bg-red-700 px-3 text-sm font-semibold text-white hover:bg-red-800`}
            onClick={() => {
              setOpen(false);
              setConfirmOpen(true);
            }}
          >
            Çıxış
          </button>
        </div>
      )}
      <ConfirmDialog
        open={confirmOpen}
        title="Çıxış"
        description="Hesabınızdan çıxmaq istəyirsiniz?"
        confirmLabel="Bəli, çıxış et"
        destructive
        onCancel={() => {
          setConfirmOpen(false);
          requestAnimationFrame(() => triggerRef.current?.focus());
        }}
        onConfirm={clearSession}
      />
    </div>
  );
}
