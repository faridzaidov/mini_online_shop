import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { useAuthStore } from '../shared/auth/auth-store';
import { Toast } from '../shared/ui/toast';
import { router } from './router';

const queryClient = new QueryClient();
useAuthStore.subscribe((current, previous) => {
  if (current.session?.token === previous.session?.token) return;

  queryClient.clear();
  if (
    router.state.matches.some(
      ({ routeId }) =>
        routeId === '/store/cart' ||
        routeId === '/store/checkout' ||
        routeId === '/store/orders/my' ||
        routeId === '/admin' ||
        (routeId === '/store/login' && Boolean(current.session)),
    )
  ) {
    void router.invalidate();
  }
});

export function App() {
  const token = useAuthStore((state) => state.session?.token);
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider key={token ?? 'guest'} router={router} />
      <Toast />
    </QueryClientProvider>
  );
}
