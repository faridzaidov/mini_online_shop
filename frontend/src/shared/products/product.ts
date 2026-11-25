export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string;
  stock: number;
  category: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}
