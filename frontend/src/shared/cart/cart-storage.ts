import type { CartItem } from './cart-store';

const legacyKey = 'mini-magaza-cart';
const accountKey = (userId: string) => `${legacyKey}:${userId}`;

interface LegacyCartData {
  state?: { carts?: Record<string, unknown> };
}

function parseCartData(value: string | null): unknown {
  try {
    return value === null ? null : JSON.parse(value);
  } catch {
    return null;
  }
}

export function readCart(userId: string): CartItem[] | undefined {
  try {
    const saved = localStorage.getItem(accountKey(userId));
    if (saved !== null) {
      const items = parseCartData(saved);
      return Array.isArray(items) ? items : [];
    }

    const legacy = parseCartData(
      localStorage.getItem(legacyKey),
    ) as LegacyCartData | null;
    const items = legacy?.state?.carts?.[userId];
    if (!Array.isArray(items)) return [];

    writeCart(userId, items);
    return items;
  } catch {
    return undefined;
  }
}

export function writeCart(userId: string, items: CartItem[]) {
  try {
    localStorage.setItem(accountKey(userId), JSON.stringify(items));
  } catch {
    return;
  }
}
