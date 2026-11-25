import { useState } from 'react';
import { buttonClass } from '../../../shared/ui/ui-classes';

export function QuantityPicker({ stock }: { stock: number }) {
  const [selected, setSelected] = useState(1);
  const quantity = Math.min(selected, stock);

  return (
    <fieldset className="mb-4 min-w-0" disabled={stock === 0}>
      <legend className="mb-1.5 font-[650]">Miqdar</legend>
      <div className="flex items-center gap-2">
        <button
          className={`${buttonClass} min-w-11`}
          type="button"
          aria-label="Miqdarı azalt"
          disabled={quantity <= 1}
          onClick={() => setSelected(quantity - 1)}
        >
          −
        </button>
        <output
          className="min-w-11 text-center tabular-nums"
          aria-label="Seçilmiş miqdar"
        >
          {quantity}
        </output>
        <button
          className={`${buttonClass} min-w-11`}
          type="button"
          aria-label="Miqdarı artır"
          disabled={quantity >= stock}
          onClick={() => setSelected(quantity + 1)}
        >
          +
        </button>
      </div>
    </fieldset>
  );
}
