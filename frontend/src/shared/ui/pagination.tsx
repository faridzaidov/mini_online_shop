import { buttonClass } from './ui-classes';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  disabled: boolean;
  ariaLabel?: string;
  onPageChange: (page: number) => void;
}

export function Pagination({
  page,
  pageSize,
  total,
  disabled,
  ariaLabel = 'Kataloq səhifələri',
  onPageChange,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (pageCount === 1 && page === 1) return null;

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
