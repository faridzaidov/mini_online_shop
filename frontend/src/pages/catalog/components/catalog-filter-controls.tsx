import { fieldClass, focusClass } from '../../../shared/ui/ui-classes';
import { Select } from '../../../shared/ui/select';
import { priceRangeError } from '../model/catalog-price';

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
}: CatalogFiltersProps) {
  const priceError = priceRangeError(minPrice, maxPrice);
  const values = [...new Set([...categories, ...(category ? [category] : [])])];
  values.sort((a, b) =>
    a === 'Ev və mətbəx' ? -1 : b === 'Ev və mətbəx' ? 1 : 0,
  );
  const options = [
    { label: 'Hamısı', value: undefined },
    ...values.map((value) => ({ label: value, value })),
  ];

  return (
    <div
      role="search"
      aria-label="Məhsul filtrləri"
      className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)]"
    >
      <label className="relative col-span-full block w-full">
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
          className={`${fieldClass} min-h-12 pl-12 text-sm`}
        />
      </label>

      <div
        role="group"
        aria-label="Kateqoriyalar"
        className="col-span-full flex gap-2 overflow-x-auto pb-1"
      >
        {options.map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={category === value}
            onClick={() => onCategoryChange(value)}
            className={`${focusClass} pressable min-h-10 shrink-0 cursor-pointer rounded-full border px-4 text-sm whitespace-nowrap ${category === value ? 'border-store-accent bg-store-accent text-white' : 'border-store-line bg-store-surface text-store-muted hover:border-store-accent hover:text-store-link'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="contents">
        <label className="block min-w-0 text-sm text-store-ink">
          <span className="mb-2 block">Min. qiymət (AZN)</span>
          <input
            type="text"
            inputMode="decimal"
            value={minPrice}
            onChange={(event) => onMinPriceChange(event.target.value)}
            placeholder="0"
            aria-invalid={Boolean(priceError)}
            className={`${fieldClass} text-sm`}
          />
        </label>
        <label className="block min-w-0 text-sm text-store-ink">
          <span className="mb-2 block">Maks. qiymət (AZN)</span>
          <input
            type="text"
            inputMode="decimal"
            value={maxPrice}
            onChange={(event) => onMaxPriceChange(event.target.value)}
            placeholder="İstənilən"
            aria-invalid={Boolean(priceError)}
            className={`${fieldClass} text-sm`}
          />
        </label>
        <label className="col-span-2 block min-w-0 text-sm text-store-ink lg:col-span-1">
          <span className="mb-2 block">Sıralama</span>
          <Select
            className="w-full"
            value={sort ?? ''}
            onChange={(event) =>
              onSortChange(
                (event.target.value || undefined) as
                  'priceAsc' | 'priceDesc' | undefined,
              )
            }
          >
            <option value="">Ən yenilər</option>
            <option value="priceAsc">Qiymət: artan</option>
            <option value="priceDesc">Qiymət: azalan</option>
          </Select>
        </label>
      </div>
      {priceError && (
        <p className="col-span-full text-sm text-store-error" role="alert">
          {priceError}
        </p>
      )}
    </div>
  );
}
