<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MyOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'createdAt' => $this->createdAt->utc()->format('Y-m-d\TH:i:s.v\Z'),
            'status' => $this->status,
            'totalPrice' => $this->totalPrice,
            'items' => $this->items->map(fn ($item): array => [
                'id' => $item->id,
                'productId' => $item->productId,
                'productName' => $item->productName,
                'imageUrl' => $item->imageUrl,
                'quantity' => $item->quantity,
                'unitPrice' => $item->unitPrice,
            ])->all(),
        ];
    }
}
