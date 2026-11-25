import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { useAuthStore } from '../shared/auth/auth-store';
import { router } from './router';

const queryClient = new QueryClient();
useAuthStore.subscribe((current, previous) => {
  if (current.session?.token !== previous.session?.token) queryClient.clear();
  if (
    previous.session &&
    !current.session &&
    router.state.matches.some(
      ({ routeId }) =>
        routeId === '/cart' ||
        routeId === '/checkout' ||
        routeId === '/orders/my' ||
        routeId === '/admin/products',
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
    </QueryClientProvider>
  );
}
