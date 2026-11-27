import { Pagination } from '../../../shared/ui/pagination';
import { statusClass } from '../../../shared/ui/ui-classes';
import type { ProductList } from '../api/catalog-api';
import { ProductCard } from './product-card';

interface CatalogResultsProps {
  results: ProductList;
  paginationDisabled: boolean;
  onPageChange: (page: number) => void;
}

export function CatalogResults({
  results,
  paginationDisabled,
  onPageChange,
}: CatalogResultsProps) {
  const { items, total, page, pageSize } = results;

  return (
    <>
      <p
        className="mt-6 mb-3 text-sm leading-5 font-semibold text-store-muted"
        role="status"
      >
        {total} məhsul
      </p>
      {items.length ? (
        <ul
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="list"
        >
          {items.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={statusClass}>
          {total === 0
            ? 'Uyğun məhsul tapılmadı.'
            : 'Bu səhifədə məhsul yoxdur.'}
        </div>
      )}
      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        disabled={paginationDisabled}
        onPageChange={onPageChange}
      />
    </>
  );
}
