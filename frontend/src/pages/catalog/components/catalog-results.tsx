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
      {items.length ? (
        <ul
          className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6"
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
      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {items.length > 0 && (
          <p
            className="order-2 text-sm text-store-muted sm:order-1"
            role="status"
          >
            {total} məhsuldan {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, total)} göstərilir
          </p>
        )}
        <Pagination
          page={page}
          pageSize={pageSize}
          total={total}
          disabled={paginationDisabled}
          onPageChange={onPageChange}
          variant="catalog"
        />
      </div>
    </>
  );
}
