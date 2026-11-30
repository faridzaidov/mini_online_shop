export function parsePriceFilter(value: string): string | undefined | null {
  const price = value.trim();
  if (!price) return undefined;
  if (!/^\d{1,10}(?:[.,]\d{1,2})?$/.test(price)) return null;
  return price.replace(',', '.');
}

export function priceRangeError(minPrice: string, maxPrice: string) {
  const minimum = parsePriceFilter(minPrice);
  const maximum = parsePriceFilter(maxPrice);

  if (minimum === null || maximum === null) {
    return 'Qiyməti ən çox iki onluq rəqəmlə yazın.';
  }
  if (
    minimum !== undefined &&
    maximum !== undefined &&
    Number(minimum) > Number(maximum)
  ) {
    return 'Minimum qiymət maksimumdan böyük ola bilməz.';
  }
  return '';
}
