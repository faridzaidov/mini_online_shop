export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: string;
}

export interface MyOrder {
  id: string;
  createdAt: string;
  status: OrderStatus;
  totalPrice: string;
  items: OrderItem[];
}
