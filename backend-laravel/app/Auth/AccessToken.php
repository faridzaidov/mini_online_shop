<?php

namespace App\Auth;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use RuntimeException;

class AccessToken
{
    public static function sign(string $userId): string
    {
        $now = time();

        return JWT::encode([
            'sub' => $userId,
            'iss' => config('access-token.issuer'),
            'aud' => config('access-token.audience'),
            'iat' => $now,
            'exp' => $now + config('access-token.lifetime'),
        ], self::secret(), 'HS256');
    }

    public static function verify(string $token): ?string
    {
        $secret = self::secret();
        try {
            $claims = JWT::decode($token, new Key($secret, 'HS256'));
        } catch (\Exception) {
            return null;
        }

        if (($claims->iss ?? null) !== config('access-token.issuer')
            || ($claims->aud ?? null) !== config('access-token.audience')
            || ! isset($claims->iat, $claims->exp)
            || ! is_int($claims->iat)
            || ! is_int($claims->exp)
            || ! is_string($claims->sub ?? null)
            || ! preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iD', $claims->sub)) {
            return null;
        }

        return $claims->sub;
    }

    private static function secret(): string
    {
        $secret = config('access-token.secret');
        if (! is_string($secret) || strlen($secret) < 32) {
            throw new RuntimeException('JWT_SECRET ən azı 32 bayt olmalıdır.');
        }

        return $secret;
    }
}
