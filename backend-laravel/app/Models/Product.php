<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $table = 'Product';

    protected $keyType = 'string';

    public $incrementing = false;

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = 'updatedAt';

    protected $fillable = ['name', 'description', 'price', 'stock', 'category', 'imageUrl'];

    protected function casts(): array
    {
        return ['price' => 'decimal:2', 'createdAt' => 'datetime', 'updatedAt' => 'datetime'];
    }
}
