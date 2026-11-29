const priceFormat = new Intl.NumberFormat('az-AZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatProductPrice(price: string) {
  const amount = priceFormat
    .formatToParts(Number(price))
    .map((part) => (part.type === 'decimal' ? ',' : part.value))
    .join('');
  return `${amount} AZN`;
}

export function productPriceToCents(price: string) {
  const [whole, fraction = ''] = price.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

export function formatPriceInCents(cents: bigint) {
  const fraction = (cents % 100n).toString().padStart(2, '0');
  const whole = new Intl.NumberFormat('az-AZ').format(cents / 100n);
  return `${whole},${fraction} AZN`;
}
