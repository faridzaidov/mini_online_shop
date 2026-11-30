import { focusClass } from '../../../shared/ui/ui-classes';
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
      className="mb-[20px] grid grid-cols-2 gap-x-[12px] gap-y-[12px] min-[640px]:grid-cols-[160px_160px_minmax(0,1fr)] min-[640px]:gap-x-[16px] min-[1024px]:grid-cols-[192px_192px_minmax(0,1fr)]"
    >
      <label className="relative col-span-2 block w-full min-[640px]:col-span-3">
        <span className="sr-only">Məhsul axtarışı</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="pointer-events-none absolute top-1/2 left-[16px] size-[20px] -translate-y-1/2 text-store-muted"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Məhsul axtar..."
          className={`${focusClass} min-h-[48px] w-full rounded-[8px] border border-store-line bg-store-surface pr-[16px] pl-[48px] text-[14px] placeholder:text-store-muted`}
        />
      </label>

      <div
        role="group"
        aria-label="Kateqoriyalar"
        className="col-span-2 flex gap-[8px] overflow-x-auto pb-[4px] min-[640px]:col-span-3"
      >
        {options.map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={category === value}
            onClick={() => onCategoryChange(value)}
            className={`${focusClass} min-h-[40px] shrink-0 cursor-pointer rounded-[8px] border px-[16px] text-[14px] whitespace-nowrap ${category === value ? 'border-store-accent bg-store-accent text-white' : 'border-store-line bg-store-surface text-store-muted hover:border-store-accent hover:text-store-link'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="contents">
        <label className="block min-w-0 pt-[8px] text-[14px] text-store-ink">
          <span className="mb-[6px] block">Min. qiymət (AZN)</span>
          <input
            type="text"
            inputMode="decimal"
            value={minPrice}
            onChange={(event) => onMinPriceChange(event.target.value)}
            placeholder="0"
            aria-invalid={Boolean(priceError)}
            className={`${focusClass} min-h-[44px] w-full rounded-[8px] border border-store-line bg-store-surface px-[12px] text-[14px] text-store-ink min-[1024px]:max-w-[192px]`}
          />
        </label>
        <label className="block min-w-0 pt-[8px] text-[14px] text-store-ink">
          <span className="mb-[6px] block">Maks. qiymət (AZN)</span>
          <input
            type="text"
            inputMode="decimal"
            value={maxPrice}
            onChange={(event) => onMaxPriceChange(event.target.value)}
            placeholder="İstənilən"
            aria-invalid={Boolean(priceError)}
            className={`${focusClass} min-h-[44px] w-full rounded-[8px] border border-store-line bg-store-surface px-[12px] text-[14px] text-store-ink min-[1024px]:max-w-[192px]`}
          />
        </label>
        <label className="col-span-2 block min-w-0 pt-[8px] text-[14px] text-store-ink min-[640px]:col-span-1 min-[640px]:w-[256px] min-[640px]:justify-self-end min-[1024px]:w-[288px]">
          <span className="mb-[6px] block">Sıralama</span>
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
        <p
          className="col-span-2 text-[14px] text-store-error min-[640px]:col-span-3"
          role="alert"
        >
          {priceError}
        </p>
      )}
    </div>
  );
}
