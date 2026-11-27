import { Button } from '../../../../shared/ui/button';
import { Loader } from '../../../../shared/ui/loader';
import { Pagination } from '../../../../shared/ui/pagination';
import {
  focusClass,
  pageClass,
  pageTitleClass,
  statusClass,
} from '../../../../shared/ui/ui-classes';
import { OrdersTable } from '../components/orders-table';
import { orderStatuses, orderStatusLabels } from '../model/admin-orders-types';
import { useAdminOrders } from '../model/use-admin-orders';
import { useOrderStatus } from '../model/use-order-status';

export function AdminOrdersPage() {
  const { query, sorting, onSortingChange, status, setStatus, setPage } =
    useAdminOrders();
  const { changeStatus, pendingStatuses, error } = useOrderStatus();

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Sifarişlər</h1>
      <label className="mb-4 grid w-full gap-1.5 text-sm font-semibold sm:w-fit">
        Status filtri
        <select
          className={`${focusClass} min-h-11 rounded-lg border border-store-field bg-white px-3 py-2`}
          value={status}
          onChange={(event) => setStatus(event.currentTarget.value)}
        >
          <option value="">Bütün statuslar</option>
          {orderStatuses.map((option) => (
            <option key={option} value={option}>
              {orderStatusLabels[option]}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="mb-4 text-sm text-red-800" role="alert">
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
            onStatusChange={(change) => void changeStatus(change)}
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
    </main>
  );
}
