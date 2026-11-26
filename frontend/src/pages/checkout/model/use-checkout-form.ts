import { revalidateLogic, useForm } from '@tanstack/react-form';
import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { myOrdersQueryKey } from '../../my-orders/api/my-orders-api';
import { useAuthStore } from '../../../shared/auth/auth-store';
import { useCartStore } from '../../../shared/cart/cart-store';
import { showToast } from '../../../shared/ui/toast';
import { createOrder } from '../api/checkout-api';
import { checkoutSchema, type CheckoutValues } from './checkout-schema';
import type { CreatedOrder } from './checkout-types';

const emptyValues: CheckoutValues = { name: '', phone: '', address: '' };
// Keep contact fields in memory while the account moves between cart and checkout.
let draft: { userId: string; values: CheckoutValues } | undefined;
useAuthStore.subscribe((current, previous) => {
  if (current.session?.user.id !== previous.session?.user.id) draft = undefined;
});

export function useCheckoutForm(
  userId: string,
  onCreated: (order: CreatedOrder) => void,
) {
  const queryClient = useQueryClient();
  const mutationKey = ['checkout', userId];
  const mutationFilter = { mutationKey, exact: true };
  const pending = useIsMutating(mutationFilter) > 0;
  const { mutateAsync, error } = useMutation({
    mutationKey,
    mutationFn: createOrder,
    gcTime: 0,
    retry: false,
  });

  const form = useForm({
    defaultValues: draft?.userId === userId ? draft.values : emptyValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: checkoutSchema },
    listeners: {
      onChange: ({ formApi }) => {
        draft = { userId, values: formApi.state.values };
      },
    },
    onSubmit: async ({ value }) => {
      const { session } = useAuthStore.getState();
      const cart = useCartStore.getState();
      const items = cart.carts[userId];
      if (
        session?.user.id !== userId ||
        !items?.length ||
        queryClient.isMutating(mutationFilter)
      )
        return;

      let order: CreatedOrder;
      try {
        ({ order } = await mutateAsync({
          ...checkoutSchema.parse(value),
          items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
        }));
      } catch {
        return;
      }

      if (draft?.userId === userId) draft = undefined;
      onCreated(order);
      cart.clearCart(userId);
      showToast('Sifariş yaradıldı');
      void queryClient.invalidateQueries({
        queryKey: myOrdersQueryKey(userId),
        exact: true,
      });

      const productIds = new Set(order.items.map(({ productId }) => productId));
      void queryClient.invalidateQueries({
        predicate: ({ queryKey: [scope, id] }) =>
          scope === 'products' ||
          scope === 'admin-products' ||
          scope === 'admin-orders' ||
          (scope === 'product' &&
            typeof id === 'string' &&
            productIds.has(id.toLowerCase())),
      });
    },
  });

  return { form, error, pending };
}
