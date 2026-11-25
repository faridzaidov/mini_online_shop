import type { CheckoutValues } from './checkout-schema';

interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderInput extends CheckoutValues {
  items: OrderItemInput[];
}

interface OrderItem extends OrderItemInput {
  id: string;
  productName: string;
  unitPrice: string;
}

export interface CreatedOrder extends CheckoutValues {
  id: string;
  userId: string;
  totalPrice: string;
  status: 'pending';
  createdAt: string;
  items: OrderItem[];
}
