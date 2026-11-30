import { useState } from 'react';
import { focusClass } from '../../../shared/ui/ui-classes';
import { Select } from '../../../shared/ui/select';

interface CatalogFiltersProps {
  query: string;
  category?: string;
  minPrice: string;
  maxPrice: string;
  sort?: 'priceAsc' | 'priceDesc';
  categories: string[];
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: string | undefined) => void;
  onSortChange: (sort: 'priceAsc' | 'priceDesc' | undefined) => void;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onPriceSubmit: (minPrice?: string, maxPrice?: string) => void;
}

export function CatalogFilters({
  query,
  category,
  minPrice,
  maxPrice,
  sort,
  categories,
  onQueryChange,
  onCategoryChange,
  onSortChange,
  onMinPriceChange,
  onMaxPriceChange,
  onPriceSubmit,
}: CatalogFiltersProps) {
  const [priceError, setPriceError] = useState('');
  const values = [...new Set([...categories, ...(category ? [category] : [])])];
  values.sort((a, b) =>
    a === 'Ev və mətbəx' ? -1 : b === 'Ev və mətbəx' ? 1 : 0,
  );
  const options = [
    { label: 'Hamısı', value: undefined },
    ...values.map((value) => ({ label: value, value })),
  ];

  return (
    <div role="search" aria-label="Məhsul filtrləri" className="mb-5 sm:mb-3">
      <div className="flex flex-wrap gap-4">
        <label className="relative block w-full lg:max-w-120">
          <span className="sr-only">Məhsul axtarışı</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-store-muted"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Məhsul axtar..."
            className={`${focusClass} min-h-12 w-full rounded-lg border border-store-line bg-store-surface pr-4 pl-12 text-sm placeholder:text-store-muted`}
          />
        </label>
        <label className="ml-auto block w-full sm:w-auto">
          <span className="sr-only">Məhsulları sırala</span>
          <Select
            variant="catalog"
            className="w-full sm:w-58"
            value={sort ?? ''}
            onChange={(event) =>
              onSortChange(
                (event.target.value || undefined) as
                  'priceAsc' | 'priceDesc' | undefined,
              )
            }
          >
            <option value="">Sırala: Ən yenilər ↓</option>
            <option value="priceAsc">Qiymət: artan ↑</option>
            <option value="priceDesc">Qiymət: azalan ↓</option>
          </Select>
        </label>
      </div>
      <form
        className="mt-4 flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const minimum = minPrice.trim();
          const maximum = maxPrice.trim();
          const validPrice = /^\d{1,10}(?:\.\d{1,2})?$/;
          if (
            (minimum && !validPrice.test(minimum)) ||
            (maximum && !validPrice.test(maximum))
          ) {
            setPriceError('Qiyməti ən çox iki onluq rəqəmlə yazın.');
            return;
          }
          if (minimum && maximum && Number(minimum) > Number(maximum)) {
            setPriceError('Minimum qiymət maksimumdan böyük ola bilməz.');
            return;
          }
          setPriceError('');
          onPriceSubmit(minimum || undefined, maximum || undefined);
        }}
      >
        <label className="min-w-0 flex-1 text-sm text-store-muted sm:flex-none">
          <span className="mb-1 block">Minimum qiymət (AZN)</span>
          <input
            type="text"
            inputMode="decimal"
            value={minPrice}
            onChange={(event) => {
              setPriceError('');
              onMinPriceChange(event.target.value);
            }}
            placeholder="0.00"
            className={`${focusClass} min-h-11 w-full rounded-lg border border-store-line bg-store-surface px-3 text-sm text-store-ink sm:w-36`}
          />
        </label>
        <label className="min-w-0 flex-1 text-sm text-store-muted sm:flex-none">
          <span className="mb-1 block">Maksimum qiymət (AZN)</span>
          <input
            type="text"
            inputMode="decimal"
            value={maxPrice}
            onChange={(event) => {
              setPriceError('');
              onMaxPriceChange(event.target.value);
            }}
            placeholder="9999.99"
            className={`${focusClass} min-h-11 w-full rounded-lg border border-store-line bg-store-surface px-3 text-sm text-store-ink sm:w-36`}
          />
        </label>
        <button
          type="submit"
          className={`${focusClass} min-h-11 rounded-lg bg-store-accent px-4 text-sm font-medium text-white`}
        >
          Tətbiq et
        </button>
        {(minPrice || maxPrice) && (
          <button
            type="button"
            onClick={() => {
              setPriceError('');
              onPriceSubmit();
            }}
            className={`${focusClass} min-h-11 rounded-lg border border-store-line bg-store-surface px-4 text-sm text-store-muted`}
          >
            Təmizlə
          </button>
        )}
        {priceError && (
          <p className="w-full text-sm text-store-error" role="alert">
            {priceError}
          </p>
        )}
      </form>
      <div
        role="group"
        aria-label="Kateqoriyalar"
        className="mt-4 flex gap-2 overflow-x-auto pb-1"
      >
        {options.map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={category === value}
            onClick={() => onCategoryChange(value)}
            className={`${focusClass} min-h-10 shrink-0 cursor-pointer rounded-lg border px-4 text-sm whitespace-nowrap ${category === value ? 'border-store-accent bg-store-accent text-white' : 'border-store-line bg-store-surface text-store-muted hover:border-store-accent hover:text-store-link'}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
