<?php

namespace App\Http\Requests;

class AuthFields
{
    public static function email(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $email = strtolower(trim($value));
        if (strlen($email) > 254 || ! preg_match('/^[a-z0-9.!#$%&\x27*+\/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/D', $email)) {
            return null;
        }

        $local = explode('@', $email, 2)[0];
        if (strlen($local) > 64 || str_starts_with($local, '.') || str_ends_with($local, '.') || str_contains($local, '..')) {
            return null;
        }

        return $email;
    }

    public static function password(mixed $value): ?string
    {
        if (! is_string($value) || str_contains($value, "\0") || trim($value) === '') {
            return null;
        }

        $length = mb_strlen($value, 'UTF-8');

        return $length >= 8 && $length <= 128 ? $value : null;
    }
}
