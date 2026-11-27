import { Button } from './button';

interface QuantityPickerProps {
  quantity: number;
  stock: number;
  onChange: (quantity: number) => void;
}

export function QuantityPicker({
  quantity,
  stock,
  onChange,
}: QuantityPickerProps) {
  return (
    <fieldset className="mb-4 min-w-0" disabled={stock === 0}>
      <legend className="mb-1.5 font-semibold">Miqdar</legend>
      <div className="flex items-center gap-2">
        <Button
          className="min-w-11"
          aria-label="Miqdarı azalt"
          disabled={quantity <= 1}
          onClick={() => onChange(quantity - 1)}
        >
          −
        </Button>
        <output
          className="min-w-11 text-center tabular-nums"
          aria-label="Seçilmiş miqdar"
        >
          {quantity}
        </output>
        <Button
          className="min-w-11"
          aria-label="Miqdarı artır"
          disabled={quantity >= stock}
          onClick={() => onChange(quantity + 1)}
        >
          +
        </Button>
      </div>
    </fieldset>
  );
}
