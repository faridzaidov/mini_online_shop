<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    protected $table = 'Order';

    protected $keyType = 'string';

    public $incrementing = false;

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = null;

    protected $fillable = ['id', 'userId', 'name', 'phone', 'address', 'totalPrice'];

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class, 'orderId');
    }

    protected function casts(): array
    {
        return ['totalPrice' => 'decimal:2', 'createdAt' => 'datetime'];
    }
}
