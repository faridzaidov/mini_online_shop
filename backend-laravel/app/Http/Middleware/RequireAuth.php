<?php

namespace App\Http\Middleware;

use App\Auth\AccessToken;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $header = $request->header('Authorization', '');
        $token = preg_match('/^Bearer +(\S+)$/iD', $header, $matches) ? $matches[1] : null;
        $id = $token ? AccessToken::verify($token) : null;
        $user = $id ? User::select('id', 'role')->find($id) : null;

        if (! $user) {
            return response()->json(['message' => 'Etibarlı giriş tokeni tələb olunur.'], 401)
                ->header('WWW-Authenticate', 'Bearer');
        }

        $request->attributes->set('authUser', $user);

        return $next($request);
    }
}
