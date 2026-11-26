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
import type { AdminProductList } from '../model/admin-product-types';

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
    <div
      role="region"
      aria-label="Məhsul cədvəli"
      tabIndex={0}
      className={`${focusClass} overflow-x-auto rounded-2xl border border-store-line bg-white`}
    >
      <table className="w-full min-w-[38rem] table-fixed text-left text-sm">
        <thead className="bg-store-filters">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map(({ id, column, getContext }) => {
                const sorted = column.getIsSorted();
                const title = flexRender(column.columnDef.header, getContext());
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
  );
}
