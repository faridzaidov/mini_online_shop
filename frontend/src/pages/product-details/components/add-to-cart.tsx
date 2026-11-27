import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuthStore } from '../../../shared/auth/auth-store';
import { useCartStore } from '../../../shared/cart/cart-store';
import type { Product } from '../../../shared/products/product';
import { Button } from '../../../shared/ui/button';
import { QuantityPicker } from '../../../shared/ui/quantity-picker';
import { showToast } from '../../../shared/ui/toast';

export function AddToCart({ product }: { product: Product }) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(1);
  const [atStockLimit, setAtStockLimit] = useState(false);
  const quantity = Math.min(selected, product.stock);

  function handleAdd() {
    const userId = useAuthStore.getState().session?.user.id;
    if (!userId) {
      void navigate({ to: '/login' });
      return;
    }

    const result = useCartStore
      .getState()
      .addProduct(userId, product, quantity);
    setAtStockLimit(result.atStockLimit);
    if (result.added) showToast('Səbətə əlavə olundu');
  }

  return (
    <>
      <QuantityPicker
        quantity={quantity}
        stock={product.stock}
        onChange={setSelected}
      />
      <Button
        className="w-full sm:w-auto"
        disabled={product.stock === 0}
        onClick={handleAdd}
      >
        Səbətə əlavə et
      </Button>
      <div role="status">
        {atStockLimit && (
          <p className="mt-3 text-sm text-store-muted">
            Stok limitinə çatdınız. Ən çox {product.stock} ədəd əlavə etmək
            olar.
          </p>
        )}
      </div>
    </>
  );
}
