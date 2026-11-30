import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Loader } from '../../../shared/ui/loader';
import {
  buttonClass,
  statusClass,
  storeContainerClass,
  titleClass,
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
  const { q, category, minPrice, maxPrice, page = 1, sort } = search;
  const [draft, setDraft] = useState({
    search,
    category,
    value: q ?? '',
    minPrice: minPrice ?? '',
    maxPrice: maxPrice ?? '',
  });

  if (
    draft.search.q !== q ||
    draft.search.category !== category ||
    draft.search.page !== search.page ||
    draft.search.minPrice !== minPrice ||
    draft.search.maxPrice !== maxPrice
  ) {
    setDraft({
      search,
      category,
      value: q ?? '',
      minPrice: minPrice ?? '',
      maxPrice: maxPrice ?? '',
    });
  }

  const { value, category: draftCategory } = draft;
  const term = value.trim() || undefined;
  const filtersPending = term !== q || draftCategory !== category;
  useEffect(() => {
    if (!filtersPending) return;
    const timeout = window.setTimeout(() => {
      onSearchChange({
        q: value.trim() || undefined,
        category: draftCategory,
        minPrice,
        maxPrice,
        sort,
      });
    }, searchDebounceMs);
    return () => window.clearTimeout(timeout);
  }, [
    filtersPending,
    value,
    draftCategory,
    minPrice,
    maxPrice,
    sort,
    onSearchChange,
  ]);

  const products = useQuery({
    queryKey: ['products', { q, category, minPrice, maxPrice, page, sort }],
    queryFn: ({ signal }) =>
      fetchProducts({ q, category, minPrice, maxPrice, page, sort }, signal),
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 15_000,
  });

  const categories = products.data?.categories ?? [];
  const loading = products.isPending || products.isPlaceholderData;
  const results = products.isPlaceholderData ? undefined : products.data;

  return (
    <main className={`${storeContainerClass} py-8 sm:py-10`}>
      <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
        <div>
          <h1 className={`${titleClass} mb-1 text-[28px] sm:text-[32px]`}>
            Məhsullar
          </h1>
          <p className="text-sm text-store-muted">
            Ev, iş və gündəlik həyat üçün.
          </p>
        </div>
        {products.data && (
          <p className="hidden shrink-0 pb-1 text-sm text-store-muted sm:block">
            {products.data.total} məhsul
          </p>
        )}
      </div>

      <CatalogFilters
        query={draft.value}
        category={draftCategory}
        minPrice={draft.minPrice}
        maxPrice={draft.maxPrice}
        sort={sort}
        categories={categories}
        onQueryChange={(value) =>
          setDraft((draft) => ({ ...draft, value: value.replaceAll('\0', '') }))
        }
        onCategoryChange={(nextCategory) => {
          if (term === q) {
            onSearchChange({
              q,
              category: nextCategory,
              minPrice,
              maxPrice,
              sort,
            });
          } else {
            setDraft((draft) => ({ ...draft, category: nextCategory }));
          }
        }}
        onSortChange={(nextSort) =>
          onSearchChange({ q, category, minPrice, maxPrice, sort: nextSort })
        }
        onMinPriceChange={(next) =>
          setDraft((draft) => ({ ...draft, minPrice: next }))
        }
        onMaxPriceChange={(next) =>
          setDraft((draft) => ({ ...draft, maxPrice: next }))
        }
        onPriceSubmit={(nextMin, nextMax) => {
          setDraft((draft) => ({
            ...draft,
            minPrice: nextMin ?? '',
            maxPrice: nextMax ?? '',
          }));
          onSearchChange({
            q: term,
            category: draftCategory,
            minPrice: nextMin,
            maxPrice: nextMax,
            sort,
          });
        }}
      />

      <section aria-label="Məhsullar">
        {loading ? (
          <Loader label="Məhsullar yüklənir…" />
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
                  minPrice,
                  maxPrice,
                  sort,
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
