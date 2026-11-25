import { create } from 'zustand';
import { useAuthStore } from '../auth/auth-store';
import type { Product } from '../products/product';
import { readCart, writeCart } from './cart-storage';

type CartProduct = Pick<
  Product,
  'id' | 'name' | 'imageUrl' | 'price' | 'stock'
>;

export interface CartItem extends CartProduct {
  quantity: number;
}

export interface AddToCartResult {
  added: boolean;
  atStockLimit: boolean;
}

interface CartState {
  carts: Partial<Record<string, CartItem[]>>;
  addProduct: (
    userId: string,
    product: CartProduct,
    quantity: number,
  ) => AddToCartResult;
  setQuantity: (userId: string, productId: string, quantity: number) => void;
  removeProduct: (userId: string, productId: string) => void;
  clearCart: (userId: string) => void;
}

const emptyCart: readonly CartItem[] = [];

export const useCartStore = create<CartState>()((set, get) => {
  function setCart(userId: string, items: CartItem[]) {
    writeCart(userId, items);
    set(({ carts }) => ({ carts: { ...carts, [userId]: items } }));
  }

  return {
    carts: {},
    addProduct: (userId, product, quantity) => {
      const { carts } = get();
      const items = carts[userId] ?? emptyCart;
      const previous = items.find((item) => item.id === product.id);
      const previousQuantity = previous?.quantity ?? 0;
      const nextQuantity = Math.min(product.stock, previousQuantity + quantity);

      if (nextQuantity > 0) {
        const { id, name, imageUrl, price, stock } = product;
        const line = {
          id,
          name,
          imageUrl,
          price,
          stock,
          quantity: nextQuantity,
        };
        const nextItems = previous
          ? items.map((item) => (item.id === id ? line : item))
          : [...items, line];
        setCart(userId, nextItems);
      }

      return {
        added: nextQuantity > previousQuantity,
        atStockLimit: nextQuantity === product.stock,
      };
    },
    setQuantity: (userId, productId, quantity) => {
      const items = get().carts[userId] ?? emptyCart;
      setCart(
        userId,
        items.map((item) => {
          if (item.id !== productId) return item;
          return {
            ...item,
            quantity: Math.min(item.stock, Math.max(1, quantity)),
          };
        }),
      );
    },
    removeProduct: (userId, productId) => {
      const items = get().carts[userId] ?? emptyCart;
      setCart(
        userId,
        items.filter((item) => item.id !== productId),
      );
    },
    clearCart: (userId) => setCart(userId, []),
  };
});

function loadCart(userId: string | undefined) {
  if (!userId) return;

  const items = readCart(userId);
  if (items) {
    useCartStore.setState(({ carts }) => ({
      carts: { ...carts, [userId]: items },
    }));
  }
}

loadCart(useAuthStore.getState().session?.user.id);
useAuthStore.subscribe((current, previous) => {
  const userId = current.session?.user.id;
  if (userId !== previous.session?.user.id) loadCart(userId);
});

export function useCartItems(userId: string | undefined) {
  return useCartStore((state) =>
    userId ? (state.carts[userId] ?? emptyCart) : emptyCart,
  );
}
