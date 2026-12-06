<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public static $wrap = null;

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'price' => $this->price,
            'stock' => $this->stock,
            'category' => $this->category,
            'imageUrl' => $this->imageUrl,
            'createdAt' => $this->createdAt->utc()->format('Y-m-d\TH:i:s.v\Z'),
            'updatedAt' => $this->updatedAt->utc()->format('Y-m-d\TH:i:s.v\Z'),
        ];
    }
}
