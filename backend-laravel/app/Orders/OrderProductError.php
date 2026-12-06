<?php

namespace App\Orders;

use RuntimeException;

class OrderProductError extends RuntimeException
{
    public function __construct(public readonly int $status, public readonly string $productId, string $message)
    {
        parent::__construct($message);
    }
}
