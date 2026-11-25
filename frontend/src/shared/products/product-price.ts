const priceFormat = new Intl.NumberFormat('az-AZ', {
  style: 'currency',
  currency: 'AZN',
});

export function formatProductPrice(price: string) {
  return priceFormat.format(Number(price));
}
