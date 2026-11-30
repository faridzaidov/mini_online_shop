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
import { CatalogFilters } from '../components/catalog-filter-controls';
import { CatalogResults } from '../components/catalog-results';
import { CatalogHero } from '../components/catalog-hero';
import { parsePriceFilter, priceRangeError } from '../model/catalog-price';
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
  const nextMinPrice = parsePriceFilter(draft.minPrice);
  const nextMaxPrice = parsePriceFilter(draft.maxPrice);
  const priceError = priceRangeError(draft.minPrice, draft.maxPrice);
  const filtersPending =
    term !== q ||
    draftCategory !== category ||
    nextMinPrice !== minPrice ||
    nextMaxPrice !== maxPrice;
  useEffect(() => {
    if (!filtersPending || priceError) return;
    const timeout = window.setTimeout(() => {
      onSearchChange({
        q: value.trim() || undefined,
        category: draftCategory,
        minPrice: nextMinPrice ?? undefined,
        maxPrice: nextMaxPrice ?? undefined,
        sort,
      });
    }, searchDebounceMs);
    return () => window.clearTimeout(timeout);
  }, [
    filtersPending,
    value,
    draftCategory,
    nextMinPrice,
    nextMaxPrice,
    priceError,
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
  const showHero =
    !q && !category && !minPrice && !maxPrice && !sort && page === 1;

  return (
    <main className={`${storeContainerClass} py-8 sm:py-10`}>
      {showHero && <CatalogHero product={products.data?.items[0]} />}
      <div className="mb-6 flex items-end justify-between gap-4 border-b border-store-line pb-5">
        {showHero ? (
          <h2 className={`${titleClass} text-3xl sm:text-4xl`}>Məhsullar</h2>
        ) : (
          <h1 className={`${titleClass} text-3xl sm:text-4xl`}>Məhsullar</h1>
        )}
        {products.data && (
          <p className="shrink-0 pb-1 text-sm text-store-muted">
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
          if (term === q && !filtersPending) {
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
          onSearchChange({
            q: term,
            category: draftCategory,
            minPrice: priceError ? minPrice : (nextMinPrice ?? undefined),
            maxPrice: priceError ? maxPrice : (nextMaxPrice ?? undefined),
            sort: nextSort,
          })
        }
        onMinPriceChange={(next) =>
          setDraft((draft) => ({ ...draft, minPrice: next }))
        }
        onMaxPriceChange={(next) =>
          setDraft((draft) => ({ ...draft, maxPrice: next }))
        }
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
