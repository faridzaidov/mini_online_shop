import { focusClass } from '../../../shared/ui/ui-classes';

interface CatalogFiltersProps {
  query: string;
  category?: string;
  sort?: 'priceAsc' | 'priceDesc';
  categories: string[];
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: string | undefined) => void;
  onSortChange: (sort: 'priceAsc' | 'priceDesc' | undefined) => void;
}

export function CatalogFilters({
  query,
  category,
  sort,
  categories,
  onQueryChange,
  onCategoryChange,
  onSortChange,
}: CatalogFiltersProps) {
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
      <div className="flex gap-4">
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
            className={`${focusClass} min-h-12 w-full rounded-lg border border-store-line bg-white pr-4 pl-12 text-sm placeholder:text-store-muted`}
          />
        </label>
        <label className="ml-auto hidden lg:block">
          <span className="sr-only">Məhsulları sırala</span>
          <select
            className={`${focusClass} min-h-12 w-58 rounded-lg border border-store-line bg-white px-3 text-sm`}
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
          </select>
        </label>
      </div>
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
            className={`${focusClass} min-h-10 shrink-0 cursor-pointer rounded-lg border px-4 text-sm whitespace-nowrap ${category === value ? 'border-store-accent bg-store-accent text-white' : 'border-store-line bg-white text-store-muted hover:border-store-accent hover:text-store-accent'}`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
