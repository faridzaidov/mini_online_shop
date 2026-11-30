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
  const { mutateAsync, isPending, error } = useProductMutation();

  async function confirm() {
    try {
      await mutateAsync({ kind: 'delete', id: product.id });
      onSuccess('Məhsul silindi');
    } catch {
      // The dialog stays open with the mutation error so the user can retry.
    }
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
      onConfirm={() => void confirm()}
    />
  );
}
