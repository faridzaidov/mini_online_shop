interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface OrderInput {
  name: string;
  phone: string;
  address: string;
  items: OrderItemInput[];
}

const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const maxQuantity = 2_147_483_647;

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && uuidPattern.test(value);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown) {
  if (typeof value !== 'string' || value.includes('\0')) return '';
  return value.trim();
}

export function validateOrder(
  body: unknown,
): { data: OrderInput } | { message: string } {
  if (!isObject(body))
    return { message: 'Sifariş məlumatı JSON obyekti olmalıdır.' };

  const name = readText(body.name);
  const phone = readText(body.phone);
  const address = readText(body.address);
  const digits = phone.replace(/\D/g, '');

  if (!name || [...name].length > 100) {
    return { message: 'Alıcının adı 1–100 simvol olmalıdır.' };
  }

  if (
    phone.length > 32 ||
    !/^\+?[\d ()-]+$/.test(phone) ||
    digits.length < 7 ||
    digits.length > 15
  ) {
    return { message: 'Telefon nömrəsində 7–15 rəqəm olmalıdır.' };
  }

  if (!address) return { message: 'Ünvan boş ola bilməz.' };

  if (!Array.isArray(body.items) || !body.items.length) {
    return { message: 'Sifarişdə ən azı bir məhsul olmalıdır.' };
  }

  const items: OrderItemInput[] = [];
  const productIds = new Set<string>();

  for (const [index, item] of body.items.entries()) {
    const position = index + 1;
    if (!isObject(item) || !isUuid(item.productId)) {
      return {
        message: `${position}-ci məhsulun productId dəyəri UUID olmalıdır.`,
      };
    }

    const { quantity } = item;
    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > maxQuantity
    ) {
      return {
        message: `${position}-ci məhsulun quantity dəyəri 1–${maxQuantity} aralığında tam ədəd olmalıdır.`,
      };
    }

    const productId = item.productId.toLowerCase();
    if (productIds.has(productId))
      return { message: 'Sifarişdə təkrar məhsul ID-si ola bilməz.' };

    productIds.add(productId);
    items.push({ productId, quantity });
  }

  return { data: { name, phone, address, items } };
}
