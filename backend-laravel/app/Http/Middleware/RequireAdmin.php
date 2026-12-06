<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->attributes->get('authUser');
        if (! $user instanceof User) {
            return response()->json(['message' => 'Etibarlı giriş tokeni tələb olunur.'], 401)
                ->header('WWW-Authenticate', 'Bearer');
        }

        if ($user->role !== 'ADMIN') {
            return response()->json(['message' => 'Bu əməliyyat üçün ADMIN rolu tələb olunur.'], 403);
        }

        return $next($request);
    }
}
