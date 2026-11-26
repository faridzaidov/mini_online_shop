import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useAuthStore } from '../../../shared/auth/auth-store';
import { Button } from '../../../shared/ui/button';
import { Loader } from '../../../shared/ui/loader';
import {
  pageClass,
  pageTitleClass,
  statusClass,
  textLinkClass,
} from '../../../shared/ui/ui-classes';
import { fetchMyOrders, myOrdersQueryKey } from '../api/my-orders-api';
import { OrderCard } from '../components/order-card';

export function MyOrdersPage() {
  const userId = useAuthStore((state) => state.session?.user.id);
  const query = useQuery({
    queryKey: myOrdersQueryKey(userId),
    queryFn: ({ signal }) => fetchMyOrders(signal),
    enabled: Boolean(userId),
    staleTime: 30_000,
    retry: false,
  });

  if (!userId) return null;

  return (
    <main className={pageClass}>
      <h1 className={pageTitleClass}>Sifarişlərim</h1>
      {query.isPending ? (
        <Loader label="Sifarişlər yüklənir…" />
      ) : query.isError ? (
        <div className={statusClass} role="alert">
          <p>Sifarişləri yükləmək mümkün olmadı.</p>
          <Button
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            Yenidən yoxla
          </Button>
        </div>
      ) : query.data.orders.length ? (
        <ul className="grid gap-4" role="list">
          {query.data.orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={statusClass}>
          <p>Hələ sifarişiniz yoxdur.</p>
          <Link to="/" className={textLinkClass}>
            Kataloqa keç
          </Link>
        </div>
      )}
    </main>
  );
}
