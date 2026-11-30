import { useEffect, useId, useRef } from 'react';
import { focusClass } from './ui-classes';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  pending?: boolean;
  error?: string | null;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  pending = false,
  error,
  destructive = false,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement;
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      openerRef.current?.focus();
    }
  }, [open]);

  useEffect(
    () => () => {
      if (ref.current?.open) ref.current.close();
      openerRef.current?.focus();
    },
    [],
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={pending}
      className="confirm-dialog m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-store-line bg-store-surface p-6 text-store-ink shadow-2xl backdrop:bg-black/45"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
    >
      <h2 id={titleId} className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      <p
        id={descriptionId}
        className="mt-3 text-sm leading-6 text-store-muted wrap-anywhere"
      >
        {description}
      </p>
      {error && (
        <p role="alert" className="mt-4 text-sm text-store-error">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          ref={cancelRef}
          type="button"
          disabled={pending}
          onClick={onCancel}
          className={`${focusClass} pressable min-h-11 rounded-lg border border-store-line px-5 text-sm font-semibold disabled:opacity-50`}
        >
          Xeyr
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onConfirm}
          className={`${focusClass} pressable min-h-11 rounded-lg px-5 text-sm font-semibold text-white disabled:opacity-50 ${destructive ? 'bg-red-700 hover:bg-red-800' : 'bg-store-accent hover:bg-store-deep'}`}
        >
          {pending ? 'Gözləyin…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
