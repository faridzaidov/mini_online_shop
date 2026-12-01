import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../../../../shared/api/api-client';
import { changeProduct } from '../api/admin-products-api';

export function useProductMutation() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: changeProduct,
    retry: false,
    onSuccess: (_product, change) =>
      queryClient.invalidateQueries({
        predicate: ({ queryKey: [scope, id] }) =>
          scope === 'admin-products' ||
          scope === 'products' ||
          (scope === 'product' &&
            change.kind !== 'create' &&
            typeof id === 'string' &&
            id.toLowerCase() === change.id),
      }),
  });

  const errorMessage =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : 'Əməliyyatı tamamlamaq mümkün olmadı.';
  return {
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.isError ? errorMessage : null,
  };
}
