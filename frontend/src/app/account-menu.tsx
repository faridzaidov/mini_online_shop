import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../shared/auth/auth-store';
import { focusClass } from '../shared/ui/ui-classes';

export function AccountMenu() {
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (confirmOpen) {
      dialog?.showModal();
      cancelRef.current?.focus();
    } else if (dialog?.open) {
      dialog.close();
    }
  }, [confirmOpen]);

  if (!session) return null;

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Hesab menyusu"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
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
          className="absolute right-0 z-50 mt-2 grid w-72 max-w-[calc(100vw-2.5rem)] gap-3 rounded-xl border border-store-line bg-store-surface p-4 shadow-lg sm:w-80"
        >
          <p className="break-all text-sm text-store-muted">
            {session.user.email}
          </p>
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
      <dialog
        ref={dialogRef}
        aria-labelledby="signout-title"
        onClose={() => {
          setConfirmOpen(false);
          triggerRef.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) setConfirmOpen(false);
        }}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-store-line bg-store-surface p-5 shadow-xl backdrop:bg-black/40"
      >
        <h2 id="signout-title" className="text-lg font-semibold">
          Hesabınızdan çıxmaq istəyirsiniz?
        </h2>
        <div className="mt-6 flex justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            className={`${focusClass} min-h-10 rounded-lg border border-store-line px-4 text-sm font-semibold`}
            onClick={() => setConfirmOpen(false)}
          >
            Xeyr
          </button>
          <button
            type="button"
            className={`${focusClass} min-h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800`}
            onClick={clearSession}
          >
            Bəli, çıxış et
          </button>
        </div>
      </dialog>
    </div>
  );
}
