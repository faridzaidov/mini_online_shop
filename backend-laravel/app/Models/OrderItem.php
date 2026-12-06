<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    protected $table = 'OrderItem';

    protected $keyType = 'string';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = ['id', 'orderId', 'productId', 'productName', 'imageUrl', 'quantity', 'unitPrice'];

    protected function casts(): array
    {
        return ['unitPrice' => 'decimal:2'];
    }
}
