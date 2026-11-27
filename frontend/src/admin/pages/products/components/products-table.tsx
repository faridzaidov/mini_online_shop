import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type SortingState,
} from '@tanstack/react-table';
import { useMemo } from 'react';
import { formatProductPrice } from '../../../../shared/products/product-price';
import type { Product } from '../../../../shared/products/product';
import { Button } from '../../../../shared/ui/button';
import { focusClass, textLinkClass } from '../../../../shared/ui/ui-classes';
import {
  sortFields,
  type AdminProductList,
} from '../model/admin-product-types';

interface ProductsTableProps {
  data: AdminProductList;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductsTable({
  data,
  sorting,
  onSortingChange,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      { accessorKey: 'name', header: 'Ad' },
      {
        accessorKey: 'price',
        header: 'Qiymət',
        cell: ({ row }) => formatProductPrice(row.original.price),
      },
      { accessorKey: 'stock', header: 'Stok' },
      { accessorKey: 'category', header: 'Kateqoriya' },
      {
        id: 'actions',
        header: 'Əməliyyat',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Button onClick={() => onEdit(row.original)}>Redaktə et</Button>
            <button
              type="button"
              className={textLinkClass}
              onClick={() => onDelete(row.original)}
            >
              Sil
            </button>
          </div>
        ),
      },
    ],
    [onEdit, onDelete],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table v8 exposes mutable state through this instance.
  const table = useReactTable({
    columns,
    data: data.items,
    getRowId: (product) => product.id,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    rowCount: data.total,
    enableMultiSort: false,
    enableSortingRemoval: false,
    sortDescFirst: false,
    state: {
      sorting,
      pagination: { pageIndex: data.page - 1, pageSize: data.pageSize },
    },
    onSortingChange,
  });

  return (
    <>
      <label className="mb-3 grid gap-1.5 text-sm font-semibold md:hidden">
        Sıralama
        <select
          className={`${focusClass} min-h-11 rounded-lg border border-store-field bg-white px-3`}
          value={`${sorting[0]?.id ?? 'name'}:${sorting[0]?.desc ? 'desc' : 'asc'}`}
          onChange={(event) => {
            const [id, direction] = event.currentTarget.value.split(':');
            if (sortFields.some((field) => field === id))
              onSortingChange([{ id, desc: direction === 'desc' }]);
          }}
        >
          <option value="name:asc">Ad: A–Z</option>
          <option value="name:desc">Ad: Z–A</option>
          <option value="price:asc">Qiymət: artan</option>
          <option value="price:desc">Qiymət: azalan</option>
          <option value="stock:asc">Stok: artan</option>
          <option value="stock:desc">Stok: azalan</option>
          <option value="category:asc">Kateqoriya: A–Z</option>
          <option value="category:desc">Kateqoriya: Z–A</option>
        </select>
      </label>
      <ul className="grid gap-3 md:hidden" role="list" aria-label="Məhsullar">
        {data.items.map((product) => (
          <li
            key={product.id}
            className="rounded-xl border border-store-line bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold wrap-anywhere">{product.name}</p>
                <p className="mt-1 text-sm text-store-muted">
                  {product.category}
                </p>
              </div>
              <p className="shrink-0 font-semibold tabular-nums">
                {formatProductPrice(product.price)}
              </p>
            </div>
            <p className="mt-3 text-sm text-store-muted">
              Stok:{' '}
              <span className="font-semibold text-store-ink">
                {product.stock}
              </span>
            </p>
            <div className="mt-4 flex items-center gap-4 border-t border-store-line pt-3">
              <Button onClick={() => onEdit(product)}>Redaktə et</Button>
              <button
                type="button"
                className={textLinkClass}
                onClick={() => onDelete(product)}
              >
                Sil
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div
        role="region"
        aria-label="Məhsul cədvəli"
        tabIndex={0}
        className={`${focusClass} hidden overflow-x-auto rounded-xl border border-store-line bg-white md:block`}
      >
        <table className="w-full table-fixed text-left text-sm">
          <thead className="bg-store-filters">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map(({ id, column, getContext }) => {
                  const sorted = column.getIsSorted();
                  const title = flexRender(
                    column.columnDef.header,
                    getContext(),
                  );
                  return (
                    <th
                      key={id}
                      scope="col"
                      className={`${column.id === 'actions' ? 'w-44' : ''} px-3 py-3`}
                      aria-sort={
                        sorted === 'asc'
                          ? 'ascending'
                          : sorted === 'desc'
                            ? 'descending'
                            : undefined
                      }
                    >
                      {column.getCanSort() ? (
                        <button
                          type="button"
                          className={`${focusClass} cursor-pointer font-semibold`}
                          onClick={column.getToggleSortingHandler()}
                        >
                          {title}{' '}
                          <span aria-hidden="true">
                            {sorted === 'asc'
                              ? '↑'
                              : sorted === 'desc'
                                ? '↓'
                                : '↕'}
                          </span>
                        </button>
                      ) : (
                        title
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-store-line">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-3 wrap-anywhere">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
