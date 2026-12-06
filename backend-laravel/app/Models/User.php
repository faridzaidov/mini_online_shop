<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    protected $table = 'User';

    protected $keyType = 'string';

    public $incrementing = false;

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = null;

    protected $fillable = ['id', 'name', 'email', 'passwordHash'];

    protected $hidden = ['passwordHash'];

    protected function casts(): array
    {
        return ['createdAt' => 'datetime'];
    }
}
