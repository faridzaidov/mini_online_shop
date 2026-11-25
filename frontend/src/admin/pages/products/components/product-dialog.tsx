import { useEffect, useId, useRef, type ReactNode } from 'react';

interface ProductDialogProps {
  title: string;
  pending: boolean;
  onDismiss: () => void;
  children: ReactNode;
}

export function ProductDialog({
  title,
  pending,
  onDismiss,
  children,
}: ProductDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl border border-store-line bg-white p-5 text-store-ink backdrop:bg-black/40 sm:p-6"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onDismiss();
      }}
    >
      <h2 id={titleId} className="mb-4 text-xl font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
