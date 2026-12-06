<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $table = 'Order';

    protected $keyType = 'string';

    public $incrementing = false;

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = null;

    protected $fillable = ['id', 'userId', 'name', 'phone', 'address', 'totalPrice'];

    protected function casts(): array
    {
        return ['totalPrice' => 'decimal:2', 'createdAt' => 'datetime'];
    }
}
