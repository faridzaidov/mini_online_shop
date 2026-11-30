import { useQuery } from '@tanstack/react-query';
import { orderStatusLabels } from '../../orders/model/admin-orders-types';
import type { AdminStatistics } from '../api/statistics-api';
import { fetchAdminStatistics } from '../api/statistics-api';
import { Button } from '../../../../shared/ui/button';
import { Loader } from '../../../../shared/ui/loader';
import {
  formatPriceInCents,
  productPriceToCents,
} from '../../../../shared/products/product-price';
import {
  pageClass,
  pageTitleClass,
  statusClass,
  surfaceClass,
} from '../../../../shared/ui/ui-classes';

const countFormat = new Intl.NumberFormat('az-AZ');

function StatisticsContent({ statistics }: { statistics: AdminStatistics }) {
  const {
    productCount,
    orderCount,
    deliveredAmount,
    ordersByStatus,
    dailyOrders,
  } = statistics;
  const deliveredCount =
    ordersByStatus.find(({ status }) => status === 'delivered')?.count ?? 0;
  const cards = [
    { label: 'Məhsullar', value: countFormat.format(productCount) },
    { label: 'Sifarişlər', value: countFormat.format(orderCount) },
    {
      label: 'Çatdırılan sifarişlər',
      value: countFormat.format(deliveredCount),
    },
    {
      label: 'Çatdırılmış sifariş məbləği',
      value: formatPriceInCents(productPriceToCents(deliveredAmount)),
    },
  ];
  const largestDay = Math.max(1, ...dailyOrders.map(({ count }) => count));

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value }) => (
          <div key={label} className={`${surfaceClass} p-6`}>
            <dt className="text-xs font-medium tracking-wide text-store-muted uppercase">
              {label}
            </dt>
            <dd className="mt-4 text-3xl font-semibold wrap-anywhere tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className={`${surfaceClass} min-w-0 p-6 sm:p-8`}>
          <h2 className="font-display text-2xl font-bold">
            Son 7 günün sifarişləri
          </h2>
          <p className="mt-1 text-sm text-store-muted">
            Yaradılma tarixinə görə, UTC vaxtı ilə
          </p>
          <ol
            aria-label="Günlük sifariş sayı qrafiki"
            className="mt-6 grid grid-cols-7 gap-2 sm:gap-4"
          >
            {dailyOrders.map(({ date, count }) => (
              <li key={date} className="flex min-w-0 flex-col items-center">
                <span className="mb-2 text-sm font-semibold tabular-nums">
                  {countFormat.format(count)}
                </span>
                <div className="flex h-40 w-full items-end overflow-hidden rounded-md bg-store-filters">
                  <div
                    className="w-full rounded-t-md bg-store-link"
                    style={{ height: `${(count / largestDay) * 100}%` }}
                  />
                </div>
                <time
                  dateTime={date}
                  className="mt-2 text-center text-xs text-store-muted"
                >
                  {`${date.slice(8, 10)}.${date.slice(5, 7)}`}
                </time>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${surfaceClass} p-6 sm:p-8`}>
          <h2 className="font-display text-2xl font-bold">
            Statuslara görə sifarişlər
          </h2>
          <ul className="mt-6 space-y-5">
            {ordersByStatus.map(({ status, count }) => (
              <li key={status}>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span>{orderStatusLabels[status]}</span>
                  <span className="font-semibold tabular-nums">
                    {countFormat.format(count)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-store-filters">
                  <div
                    className="h-full rounded-full bg-store-link"
                    style={{
                      width: `${orderCount ? (count / orderCount) * 100 : 0}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

export function AdminStatisticsPage() {
  const query = useQuery({
    queryKey: ['admin-statistics'],
    queryFn: ({ signal }) => fetchAdminStatistics(signal),
    retry: false,
  });

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Statistika</h1>
      {query.isPending ? (
        <Loader label="Statistika yüklənir…" />
      ) : query.isError ? (
        <div role="alert" className={statusClass}>
          <p>Statistikanı yükləmək mümkün olmadı.</p>
          <Button
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Yenidən yoxla
          </Button>
        </div>
      ) : (
        <StatisticsContent statistics={query.data} />
      )}
    </main>
  );
}
