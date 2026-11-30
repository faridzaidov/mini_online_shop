import { Button } from '../../../../shared/ui/button';
import { useState } from 'react';
import { ConfirmDialog } from '../../../../shared/ui/confirm-dialog';
import { Loader } from '../../../../shared/ui/loader';
import { Pagination } from '../../../../shared/ui/pagination';
import { Select } from '../../../../shared/ui/select';
import {
  pageClass,
  pageTitleClass,
  statusClass,
} from '../../../../shared/ui/ui-classes';
import { OrdersTable } from '../components/orders-table';
import {
  orderStatuses,
  orderStatusLabels,
  type AdminOrder,
  type OrderStatusChange,
} from '../model/admin-orders-types';
import { useAdminOrders } from '../model/use-admin-orders';
import { useOrderStatus } from '../model/use-order-status';

function focusOrderStatus(id: string) {
  const controls = document.querySelectorAll<HTMLSelectElement>(
    `select[aria-label="Sifariş statusu ${id}"]`,
  );
  [...controls].find((control) => control.getClientRects().length > 0)?.focus();
}

export function AdminOrdersPage() {
  const { query, sorting, onSortingChange, status, setStatus, setPage } =
    useAdminOrders();
  const { changeStatus, pendingStatuses, error, isPending, clearError } =
    useOrderStatus();
  const [candidate, setCandidate] = useState<{
    order: AdminOrder;
    change: OrderStatusChange;
  } | null>(null);

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Sifarişlər</h1>
      <label className="mb-4 grid w-full gap-1.5 text-sm font-semibold sm:w-fit">
        Status filtri
        <Select
          className="py-2"
          value={status}
          onChange={(event) => setStatus(event.currentTarget.value)}
        >
          <option value="">Bütün statuslar</option>
          {orderStatuses.map((option) => (
            <option key={option} value={option}>
              {orderStatusLabels[option]}
            </option>
          ))}
        </Select>
      </label>
      {error && (
        <p className="mb-4 text-sm text-store-error" role="alert">
          {error}
        </p>
      )}
      {query.isPending ? (
        <Loader label="Sifarişlər yüklənir…" />
      ) : query.isError ? (
        <div role="alert" className={statusClass}>
          <p>Sifarişləri yükləmək mümkün olmadı.</p>
          <Button
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Yenidən yoxla
          </Button>
        </div>
      ) : query.data.orders.length === 0 ? (
        <p className={statusClass}>Uyğun sifariş yoxdur.</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-store-muted" role="status">
            {query.data.total} sifariş
          </p>
          <OrdersTable
            data={query.data}
            sorting={sorting}
            onSortingChange={onSortingChange}
            pendingStatuses={pendingStatuses}
            onStatusChange={(change) => {
              const order = query.data.orders.find(
                (item) => item.id === change.id,
              );
              if (order) {
                focusOrderStatus(change.id);
                clearError();
                setCandidate({ order, change });
              }
            }}
          />
          <Pagination
            page={query.data.page}
            pageSize={query.data.pageSize}
            total={query.data.total}
            disabled={query.isFetching}
            onPageChange={setPage}
            ariaLabel="Admin sifariş səhifələri"
          />
        </>
      )}
      <ConfirmDialog
        open={Boolean(candidate)}
        title="Sifariş statusunu dəyiş"
        description={
          candidate
            ? `Sifariş № ${candidate.order.id}: ${orderStatusLabels[candidate.order.status]} → ${orderStatusLabels[candidate.change.status]}. Davam etmək istəyirsiniz?`
            : ''
        }
        confirmLabel={
          candidate?.change.status === 'cancelled'
            ? 'Sifarişi ləğv et'
            : 'Statusu dəyiş'
        }
        destructive={candidate?.change.status === 'cancelled'}
        pending={isPending}
        error={candidate ? error : undefined}
        onCancel={() => {
          const id = candidate?.order.id;
          setCandidate(null);
          requestAnimationFrame(() => {
            if (id) focusOrderStatus(id);
          });
        }}
        onConfirm={() => {
          if (candidate)
            void changeStatus(candidate.change).then((success) => {
              if (success) setCandidate(null);
            });
        }}
      />
    </main>
  );
}
