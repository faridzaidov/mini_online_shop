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
  orderSortFields,
  type AdminOrder,
  type AdminOrdersList,
  type OrderStatusChange,
} from '../model/admin-orders-types';
import { OrderStatusSelect } from './order-status-select';

interface OrdersTableProps {
  data: AdminOrdersList;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  pendingStatuses: Partial<Record<string, AdminOrder['status']>>;
  onStatusChange: (change: OrderStatusChange) => void;
}

const dateFormat = new Intl.DateTimeFormat('az-AZ', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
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
        cell: ({ row }) => (
          <OrderStatusSelect
            order={row.original}
            pending={pendingStatuses[row.original.id]}
            onStatusChange={onStatusChange}
          />
        ),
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
    <>
      <label className="mb-3 grid gap-1.5 text-sm font-semibold lg:hidden">
        Sıralama
        <select
          className={`${focusClass} min-h-11 rounded-lg border border-store-field bg-white px-3`}
          value={`${sorting[0]?.id ?? 'createdAt'}:${sorting[0]?.desc ? 'desc' : 'asc'}`}
          onChange={(event) => {
            const [id, direction] = event.currentTarget.value.split(':');
            if (orderSortFields.some((field) => field === id))
              onSortingChange([{ id, desc: direction === 'desc' }]);
          }}
        >
          <option value="createdAt:desc">Tarix: yenidən köhnəyə</option>
          <option value="createdAt:asc">Tarix: köhnədən yeniyə</option>
          <option value="totalPrice:asc">Məbləğ: artan</option>
          <option value="totalPrice:desc">Məbləğ: azalan</option>
          <option value="status:asc">Status: artan</option>
          <option value="status:desc">Status: azalan</option>
        </select>
      </label>
      <ul className="grid gap-3 lg:hidden" role="list" aria-label="Sifarişlər">
        {data.orders.map((order) => (
          <li
            key={order.id}
            className="min-w-0 rounded-xl border border-store-line bg-white p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="font-semibold">{order.name}</p>
              <p className="font-semibold tabular-nums">
                {formatPriceInCents(productPriceToCents(order.totalPrice))}
              </p>
            </div>
            <p className="mt-1 text-sm text-store-muted">
              <time dateTime={order.createdAt}>
                {dateFormat.format(new Date(order.createdAt))}
              </time>
            </p>
            <p className="mt-2 text-xs text-store-muted wrap-anywhere">
              № {order.id}
            </p>
            <div className="mt-4 border-t border-store-line pt-3">
              <OrderStatusSelect
                order={order}
                pending={pendingStatuses[order.id]}
                onStatusChange={onStatusChange}
              />
            </div>
          </li>
        ))}
      </ul>
      <div
        role="region"
        aria-label="Sifariş cədvəli"
        tabIndex={0}
        className={`${focusClass} hidden overflow-x-auto rounded-xl border border-store-line bg-white lg:block`}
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
    </>
  );
}
