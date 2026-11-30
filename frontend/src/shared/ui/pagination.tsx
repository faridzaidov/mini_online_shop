import { buttonClass } from './ui-classes';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  disabled: boolean;
  ariaLabel?: string;
  variant?: 'catalog';
  onPageChange: (page: number) => void;
}

export function Pagination({
  page,
  pageSize,
  total,
  disabled,
  ariaLabel = 'Kataloq səhifələri',
  variant,
  onPageChange,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (pageCount === 1 && page === 1) return null;

  if (variant === 'catalog') {
    const firstPage = Math.max(1, Math.min(page - 1, pageCount - 2));
    const pages = Array.from(
      { length: Math.min(3, pageCount) },
      (_, index) => firstPage + index,
    );
    const controlClass =
      'min-h-10 min-w-10 rounded-lg border border-store-line px-2 text-sm disabled:opacity-40';

    return (
      <nav className="flex gap-2 sm:justify-end" aria-label={ariaLabel}>
        <button
          type="button"
          aria-label="Əvvəlki səhifə"
          className={`${controlClass} bg-store-surface`}
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ←
        </button>
        {pages.map((number) => (
          <button
            key={number}
            type="button"
            aria-label={`Səhifə ${number}`}
            aria-current={number === page ? 'page' : undefined}
            className={`${controlClass} ${number === page ? 'border-store-accent bg-store-accent text-white' : 'bg-store-surface'}`}
            disabled={disabled}
            onClick={() => onPageChange(number)}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          aria-label="Növbəti səhifə"
          className={`${controlClass} bg-store-surface`}
          disabled={disabled || page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          →
        </button>
      </nav>
    );
  }

  return (
    <nav
      className="mt-7 flex flex-wrap items-center justify-center gap-3 text-sm tabular-nums"
      aria-label={ariaLabel}
    >
      <button
        className={buttonClass}
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(Math.min(page - 1, pageCount))}
      >
        Əvvəlki
      </button>
      <span>
        {page} / {pageCount}
      </span>
      <button
        className={buttonClass}
        type="button"
        disabled={disabled || page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Növbəti
      </button>
    </nav>
  );
}
