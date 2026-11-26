import { keepPreviousData, useQuery } from '@tanstack/react-query';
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

const searchDebounceMs = 700;

export function CatalogPage({ search, onSearchChange }: CatalogPageProps) {
  const { q, category, page = 1 } = search;
  const [draft, setDraft] = useState({ search, category, value: q ?? '' });

  if (
    draft.search.q !== q ||
    draft.search.category !== category ||
    draft.search.page !== search.page
  ) {
    setDraft({ search, category, value: q ?? '' });
  }

  const { value, category: draftCategory } = draft;
  const term = value.trim() || undefined;
  const filtersPending = term !== q || draftCategory !== category;
  useEffect(() => {
    if (!filtersPending) return;
    const timeout = window.setTimeout(() => {
      onSearchChange({ q: value.trim() || undefined, category: draftCategory });
    }, searchDebounceMs);
    return () => window.clearTimeout(timeout);
  }, [filtersPending, value, draftCategory, onSearchChange]);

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
        category={draftCategory}
        categories={categories}
        onQueryChange={(value) =>
          setDraft((draft) => ({ ...draft, value: value.replaceAll('\0', '') }))
        }
        onCategoryChange={(nextCategory) => {
          if (term === q) {
            onSearchChange({ q, category: nextCategory });
          } else {
            setDraft((draft) => ({ ...draft, category: nextCategory }));
          }
        }}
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
              paginationDisabled={filtersPending}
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
