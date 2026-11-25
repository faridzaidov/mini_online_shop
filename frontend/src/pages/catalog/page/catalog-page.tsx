import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocation } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  buttonClass,
  pageClass,
  pageTitleClass,
  statusClass,
} from '../../../shared/ui/ui-classes';
import { fetchProducts } from '../api/catalog-api';
import { CatalogFilters } from '../components/catalog-filters';
import { CatalogResults } from '../components/catalog-results';
import type { CatalogSearch } from '../model/catalog-search';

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
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Məhsul kataloqu</h1>

      <CatalogFilters
        query={draft.value}
        category={category}
        categories={categories}
        onQueryChange={(value) =>
          setDraft({ location, q, value: value.replaceAll('\0', '') })
        }
        onCategoryChange={(category) => onSearchChange({ q: term, category })}
      />

      <section aria-label="Məhsullar">
        {loading ? (
          <div className={statusClass} role="status">
            Məhsullar yüklənir…
          </div>
        ) : products.isError ? (
          <div className={statusClass} role="alert">
            <p>Məhsulları yükləmək mümkün olmadı.</p>
            <button
              className={buttonClass}
              type="button"
              onClick={() => void products.refetch()}
            >
              Yenidən yoxla
            </button>
          </div>
        ) : (
          results && (
            <CatalogResults
              results={results}
              paginationDisabled={term !== q}
              onPageChange={(next) =>
                onSearchChange({
                  q,
                  category,
                  page: next === 1 ? undefined : next,
                })
              }
            />
          )
        )}
      </section>
    </main>
  );
}
