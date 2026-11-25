const priceFormat = new Intl.NumberFormat('az-AZ', {
  style: 'currency',
  currency: 'AZN',
});

export function formatProductPrice(price: string) {
  return priceFormat.format(Number(price));
}

export function productPriceToCents(price: string) {
  const [whole, fraction = ''] = price.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

export function formatPriceInCents(cents: bigint) {
  const fraction = (cents % 100n).toString().padStart(2, '0');
  return priceFormat
    .formatToParts(cents / 100n)
    .map((part) => (part.type === 'fraction' ? fraction : part.value))
    .join('');
}
