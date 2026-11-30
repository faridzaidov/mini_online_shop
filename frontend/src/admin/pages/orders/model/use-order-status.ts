import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query';
import { useState } from 'react';
import { ApiError } from '../../../../shared/api/api-client';
import { showToast } from '../../../../shared/ui/toast';
import {
  adminOrdersQueryKey,
  updateOrderStatus,
} from '../api/admin-orders-api';
import type { AdminOrdersList, OrderStatusChange } from './admin-orders-types';

const statusMutation = { mutationKey: ['admin-order-status'], exact: true };

export function useOrderStatus() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string>();
  const pending = useMutationState({
    filters: { ...statusMutation, status: 'pending' },
    select: (mutation) => mutation.state.variables as OrderStatusChange,
  });
  const pendingStatuses = Object.fromEntries(
    pending.map(({ id, status }) => [id, status]),
  );

  const { mutateAsync, isPending } = useMutation({
    mutationKey: statusMutation.mutationKey,
    mutationFn: updateOrderStatus,
    retry: false,
    onMutate: async (change) => {
      await queryClient.cancelQueries({ queryKey: adminOrdersQueryKey });
      const previous = queryClient.getQueriesData<AdminOrdersList>({
        queryKey: adminOrdersQueryKey,
      });
      queryClient.setQueriesData<AdminOrdersList>(
        { queryKey: adminOrdersQueryKey },
        (list) =>
          list && {
            ...list,
            orders: list.orders.map((order) =>
              order.id === change.id
                ? { ...order, status: change.status }
                : order,
            ),
          },
      );
      return { previous };
    },
    onSuccess: ({ order }) => {
      queryClient.setQueriesData<AdminOrdersList>(
        { queryKey: adminOrdersQueryKey },
        (previous) =>
          previous && {
            ...previous,
            orders: previous.orders.map((item) =>
              item.id === order.id ? order : item,
            ),
          },
      );
      void queryClient.invalidateQueries({ queryKey: ['my-orders'] });
      void queryClient.invalidateQueries({
        predicate: ({ queryKey: [scope] }) =>
          scope === 'products' ||
          scope === 'product' ||
          scope === 'admin-products',
      });
      showToast('Sifarişin statusu yeniləndi');
    },
    onError: (error, _change, context) => {
      context?.previous.forEach(([key, value]) =>
        queryClient.setQueryData(key, value),
      );
      setError(
        error instanceof ApiError
          ? `Sifarişin statusu yenilənmədi. ${error.message}`
          : 'Sifarişin statusunu yeniləmək mümkün olmadı.',
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: adminOrdersQueryKey });
    },
  });

  async function changeStatus(change: OrderStatusChange) {
    if (
      queryClient.isMutating({
        ...statusMutation,
        predicate: ({ state }) =>
          (state.variables as OrderStatusChange | undefined)?.id === change.id,
      })
    )
      return false;

    setError(undefined);
    try {
      await mutateAsync(change);
      return true;
    } catch {
      return false;
    }
  }

  return {
    changeStatus,
    pendingStatuses,
    error,
    isPending,
    clearError: () => setError(undefined),
  };
}
