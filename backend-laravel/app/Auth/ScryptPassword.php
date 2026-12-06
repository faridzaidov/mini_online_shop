<?php

namespace App\Auth;

use RuntimeException;

class ScryptPassword
{
    private const N = 32768;

    private const R = 8;

    private const P = 3;

    public static function hash(string $password): string
    {
        $salt = random_bytes(16);

        return 'scrypt-v1:'.bin2hex($salt).':'.bin2hex(self::derive($password, $salt));
    }

    public static function verify(string $password, string $hash): bool
    {
        if (! preg_match('/^scrypt-v1:([0-9a-f]{32}):([0-9a-f]{128})$/iD', $hash, $parts)) {
            return false;
        }

        return hash_equals(hex2bin($parts[2]), self::derive($password, hex2bin($parts[1])));
    }

    public static function verifyDummy(string $password): void
    {
        self::verify($password, 'scrypt-v1:'.str_repeat('00', 16).':'.str_repeat('00', 64));
    }

    private static function derive(string $password, string $salt): string
    {
        if (! function_exists('scrypt')) {
            throw new RuntimeException('ext-scrypt tələb olunur.');
        }

        $key = scrypt($password, $salt, self::N, self::R, self::P, 64, true);
        if ($key === false || strlen($key) !== 64) {
            throw new RuntimeException('scrypt açarı yaradıla bilmədi.');
        }

        return $key;
    }
}
