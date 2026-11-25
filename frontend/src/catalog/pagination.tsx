interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  disabled: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({
  page,
  pageSize,
  total,
  disabled,
  onPageChange,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (pageCount === 1 && page === 1) return null;

  return (
    <nav className="pagination" aria-label="Kataloq səhifələri">
      <button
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
        type="button"
        disabled={disabled || page >= pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        Növbəti
      </button>
    </nav>
  );
}
