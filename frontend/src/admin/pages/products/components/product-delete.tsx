import type { Product } from '../../../../shared/products/product';
import { ConfirmDialog } from '../../../../shared/ui/confirm-dialog';
import { useProductMutation } from '../model/use-product-mutation';

interface ProductDeleteProps {
  product: Product;
  onDismiss: () => void;
  onSuccess: (message: string) => void;
}

export function ProductDelete({
  product,
  onDismiss,
  onSuccess,
}: ProductDeleteProps) {
  const { mutate, isPending, error } = useProductMutation();

  function confirm() {
    mutate(
      { kind: 'delete', id: product.id },
      { onSuccess: () => onSuccess('Məhsul silindi') },
    );
  }

  return (
    <ConfirmDialog
      open
      title="Məhsulu sil"
      description={`“${product.name}” məhsulunu silmək istəyirsiniz?`}
      confirmLabel="Məhsulu sil"
      destructive
      pending={isPending}
      error={error}
      onCancel={onDismiss}
      onConfirm={confirm}
    />
  );
}
