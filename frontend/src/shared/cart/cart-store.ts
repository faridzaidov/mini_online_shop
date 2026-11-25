import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '../products/product';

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

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      carts: {},
      addProduct: (userId, product, quantity) => {
        const { carts } = get();
        const items = carts[userId] ?? emptyCart;
        const previous = items.find((item) => item.id === product.id);
        const previousQuantity = previous?.quantity ?? 0;
        const nextQuantity = Math.min(
          product.stock,
          previousQuantity + quantity,
        );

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
          set({ carts: { ...carts, [userId]: nextItems } });
        }

        return {
          added: nextQuantity > previousQuantity,
          atStockLimit: nextQuantity === product.stock,
        };
      },
      setQuantity: (userId, productId, quantity) =>
        set(({ carts }) => ({
          carts: {
            ...carts,
            [userId]: (carts[userId] ?? emptyCart).map((item) => {
              if (item.id !== productId) return item;
              return {
                ...item,
                quantity: Math.min(item.stock, Math.max(1, quantity)),
              };
            }),
          },
        })),
      removeProduct: (userId, productId) =>
        set(({ carts }) => ({
          carts: {
            ...carts,
            [userId]: (carts[userId] ?? emptyCart).filter(
              (item) => item.id !== productId,
            ),
          },
        })),
      clearCart: (userId) =>
        set(({ carts }) => {
          const nextCarts = { ...carts };
          delete nextCarts[userId];
          return { carts: nextCarts };
        }),
    }),
    { name: 'mini-magaza-cart', partialize: ({ carts }) => ({ carts }) },
  ),
);

export function useCartItems(userId: string | undefined) {
  return useCartStore((state) =>
    userId ? (state.carts[userId] ?? emptyCart) : emptyCart,
  );
}
