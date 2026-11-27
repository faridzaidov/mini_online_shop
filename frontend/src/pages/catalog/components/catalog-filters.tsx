import { focusClass } from '../../../shared/ui/ui-classes';

interface CatalogFiltersProps {
  query: string;
  category?: string;
  categories: string[];
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: string | undefined) => void;
}

const labelClass = 'grid min-w-0 gap-1.5 text-sm leading-5 font-semibold';
const fieldClass = `${focusClass} min-h-11 w-full min-w-0 rounded-lg border border-store-field bg-white px-3 py-2 text-base leading-6 font-normal text-store-ink`;

export function CatalogFilters({
  query,
  category,
  categories,
  onQueryChange,
  onCategoryChange,
}: CatalogFiltersProps) {
  return (
    <div
      className="grid grid-cols-1 gap-3 rounded-xl border border-store-line bg-white p-4 shadow-sm sm:grid-cols-3"
      role="search"
      aria-label="Məhsul filtrləri"
    >
      <label className={`${labelClass} sm:col-span-2`}>
        Məhsul axtarışı
        <input
          className={`${fieldClass} placeholder:text-store-muted`}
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
