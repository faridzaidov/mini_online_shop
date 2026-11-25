import { focusClass } from '../../../shared/ui/ui-classes';

interface CatalogFiltersProps {
  query: string;
  category?: string;
  categories: string[];
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: string | undefined) => void;
}

const labelClass = 'grid min-w-0 gap-1.5 text-sm/[1.5] font-[650]';
const fieldClass = `${focusClass} min-h-[2.875rem] w-full min-w-0 rounded-lg border border-store-field bg-white px-3 py-2.5 text-base/[1.5] font-normal text-store-ink`;

export function CatalogFilters({
  query,
  category,
  categories,
  onQueryChange,
  onCategoryChange,
}: CatalogFiltersProps) {
  return (
    <div
      className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4 rounded-2xl border border-store-line bg-store-filters p-5 [@media(max-width:36rem)]:grid-cols-1 [@media(max-width:36rem)]:p-4"
      role="search"
      aria-label="Məhsul filtrləri"
    >
      <label className={labelClass}>
        Məhsul axtarışı
        <input
          className={`${fieldClass} placeholder:text-[#757575]`}
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Məhsul adını yazın"
        />
      </label>
      <label className={labelClass}>
        Kateqoriya
        <select
          className={fieldClass}
          value={category ?? ''}
          onChange={(event) =>
            onCategoryChange(event.target.value || undefined)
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
  );
}
