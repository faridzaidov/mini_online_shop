<?php

namespace App\Http\Controllers;

use App\Auth\AccessToken;
use App\Auth\ScryptPassword;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $input = $request->registrationData();
        try {
            $user = User::create([
                'id' => (string) Str::uuid(),
                'name' => $input['name'],
                'email' => $input['email'],
                'passwordHash' => ScryptPassword::hash($input['password']),
            ]);
        } catch (UniqueConstraintViolationException) {
            return response()->json(['message' => 'Bu email artıq qeydiyyatdan keçib.'], 409);
        }

        $user->refresh();

        return response()->json(['user' => (new UserResource($user))->resolve()], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->credentials();
        $user = $credentials ? User::where('email', $credentials['email'])->first() : null;
        if (! $user) {
            ScryptPassword::verifyDummy($credentials['password'] ?? '');

            return response()->json(['message' => 'Email və ya şifrə yanlışdır.'], 401);
        }

        if (! ScryptPassword::verify($credentials['password'], $user->passwordHash)) {
            return response()->json(['message' => 'Email və ya şifrə yanlışdır.'], 401);
        }

        return response()->json([
            'token' => AccessToken::sign($user->id),
            'user' => (new UserResource($user))->resolve(),
        ])->header('Cache-Control', 'no-store');
    }
}
