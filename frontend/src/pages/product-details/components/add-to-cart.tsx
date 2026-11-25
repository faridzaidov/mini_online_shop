import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuthStore } from '../../../shared/auth/auth-store';
import {
  useCartStore,
  type AddToCartResult,
} from '../../../shared/cart/cart-store';
import type { Product } from '../../../shared/products/product';
import { Button } from '../../../shared/ui/button';
import { QuantityPicker } from '../../../shared/ui/quantity-picker';

export function AddToCart({ product }: { product: Product }) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(1);
  const [notice, setNotice] = useState<AddToCartResult | null>(null);
  const quantity = Math.min(selected, product.stock);

  function handleAdd() {
    const userId = useAuthStore.getState().session?.user.id;
    if (!userId) {
      void navigate({ to: '/login' });
      return;
    }

    setNotice(useCartStore.getState().addProduct(userId, product, quantity));
  }

  return (
    <>
      <QuantityPicker
        quantity={quantity}
        stock={product.stock}
        onChange={setSelected}
      />
      <Button disabled={product.stock === 0} onClick={handleAdd}>
        Səbətə əlavə et
      </Button>
      <div role="status" className="space-y-1 text-sm">
        {notice?.added && (
          <p className="mt-3 font-semibold text-store-accent">
            Səbətə əlavə olundu
          </p>
        )}
        {notice?.atStockLimit && (
          <p className="mt-3 text-store-muted">
            Stok limitinə çatdınız. Ən çox {product.stock} ədəd əlavə etmək
            olar.
          </p>
        )}
      </div>
    </>
  );
}
