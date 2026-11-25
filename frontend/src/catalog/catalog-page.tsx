import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocation } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import type { CatalogSearch } from './catalog-search';
import { Pagination } from './pagination';
import { ProductCard } from './product-card';
import { fetchProducts } from './products-api';

interface CatalogPageProps {
  search: CatalogSearch;
  onSearchChange: (search: CatalogSearch) => void;
}

export function CatalogPage({ search, onSearchChange }: CatalogPageProps) {
  const { q, category, page = 1 } = search;
  const location = useLocation();
  const [draft, setDraft] = useState({ location, q, value: q ?? '' });

  if (draft.location !== location || draft.q !== q) {
    setDraft({ location, q, value: q ?? '' });
  }

  const term = draft.value.trim() || undefined;
  useEffect(() => {
    if (term === q) return;
    const timeout = window.setTimeout(
      () => onSearchChange({ q: term, category }),
      300,
    );
    return () => window.clearTimeout(timeout);
  }, [term, q, category, onSearchChange]);

  const products = useQuery({
    queryKey: ['products', { q, category, page }],
    queryFn: ({ signal }) => fetchProducts({ q, category, page }, signal),
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 15_000,
  });

  const categories = products.data?.categories ?? [];
  const loading = products.isPending || products.isPlaceholderData;
  const results = products.isPlaceholderData ? undefined : products.data;

  return (
    <main className="container catalog">
      <h1>Məhsul kataloqu</h1>

      <div className="filters" role="search" aria-label="Məhsul filtrləri">
        <label>
          Məhsul axtarışı
          <input
            type="search"
            value={draft.value}
            onChange={(event) =>
              setDraft({
                location,
                q,
                value: event.target.value.replaceAll('\0', ''),
              })
            }
            placeholder="Məhsul adını yazın"
          />
        </label>
        <label>
          Kateqoriya
          <select
            value={category ?? ''}
            onChange={(event) =>
              onSearchChange({
                q: term,
                category: event.target.value || undefined,
              })
            }
          >
            <option value="">Bütün kateqoriyalar</option>
            {category && !categories.includes(category) && (
              <option value={category}>{category}</option>
            )}
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section aria-label="Məhsullar">
        {loading ? (
          <div className="catalog-status" role="status">
            Məhsullar yüklənir…
          </div>
        ) : products.isError ? (
          <div className="catalog-status" role="alert">
            <p>Məhsulları yükləmək mümkün olmadı.</p>
            <button type="button" onClick={() => void products.refetch()}>
              Yenidən yoxla
            </button>
          </div>
        ) : (
          results && (
            <>
              <p className="result-count" role="status">
                {results.total} məhsul
              </p>
              {results.items.length ? (
                <ul className="product-grid">
                  {results.items.map((product) => (
                    <li key={product.id}>
                      <ProductCard product={product} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="catalog-status">
                  {results.total === 0
                    ? 'Uyğun məhsul tapılmadı.'
                    : 'Bu səhifədə məhsul yoxdur.'}
                </div>
              )}
              <Pagination
                page={results.page}
                pageSize={results.pageSize}
                total={results.total}
                disabled={term !== q}
                onPageChange={(next) =>
                  onSearchChange({
                    q,
                    category,
                    page: next === 1 ? undefined : next,
                  })
                }
              />
            </>
          )
        )}
      </section>
    </main>
  );
}
