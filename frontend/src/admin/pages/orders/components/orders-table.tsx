import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type SortingState,
} from '@tanstack/react-table';
import { useMemo } from 'react';
import {
  formatPriceInCents,
  productPriceToCents,
} from '../../../../shared/products/product-price';
import { focusClass } from '../../../../shared/ui/ui-classes';
import {
  orderStatuses,
  orderStatusLabels,
  type AdminOrder,
  type AdminOrdersList,
  type OrderStatusChange,
} from '../model/admin-orders-types';

interface OrdersTableProps {
  data: AdminOrdersList;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  pendingStatuses: Partial<Record<string, AdminOrder['status']>>;
  onStatusChange: (change: OrderStatusChange) => void;
}

const dateFormat = new Intl.DateTimeFormat('az-AZ', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function OrdersTable({
  data,
  sorting,
  onSortingChange,
  pendingStatuses,
  onStatusChange,
}: OrdersTableProps) {
  const columns = useMemo<ColumnDef<AdminOrder>[]>(
    () => [
      { accessorKey: 'id', header: 'Sifariş nömrəsi', enableSorting: false },
      { accessorKey: 'name', header: 'Alıcı adı', enableSorting: false },
      {
        accessorKey: 'createdAt',
        header: 'Tarix',
        cell: ({ row }) => (
          <time dateTime={row.original.createdAt}>
            {dateFormat.format(new Date(row.original.createdAt))}
          </time>
        ),
      },
      {
        accessorKey: 'totalPrice',
        header: 'Məbləğ',
        cell: ({ row }) =>
          formatPriceInCents(productPriceToCents(row.original.totalPrice)),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const { id, status } = row.original;
          const pending = pendingStatuses[id];
          return (
            <select
              aria-label={`Sifariş statusu ${id}`}
              disabled={pending !== undefined}
              aria-busy={pending !== undefined}
              className={`${focusClass} w-full rounded-lg border border-store-field bg-white px-2 py-2 disabled:bg-store-disabled disabled:text-store-disabled-ink`}
              value={pending ?? status}
              onChange={(event) => {
                const next = orderStatuses.find(
                  (option) => option === event.currentTarget.value,
                );
                if (next && next !== status)
                  onStatusChange({ id, status: next });
              }}
            >
              {orderStatuses.map((option) => (
                <option key={option} value={option}>
                  {orderStatusLabels[option]}
                </option>
              ))}
            </select>
          );
        },
      },
    ],
    [pendingStatuses, onStatusChange],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table v8 exposes mutable state through this instance.
  const table = useReactTable({
    columns,
    data: data.orders,
    getRowId: (order) => order.id,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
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
      aria-label="Sifariş cədvəli"
      tabIndex={0}
      className={`${focusClass} overflow-x-auto rounded-2xl border border-store-line bg-white`}
    >
      <table className="w-full min-w-[42rem] table-fixed text-left text-sm">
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
                    className={`${column.id === 'status' ? 'w-40' : ''} px-3 py-3`}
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
