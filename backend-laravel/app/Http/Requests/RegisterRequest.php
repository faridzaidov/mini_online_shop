<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function rules(): array
    {
        return [];
    }

    public function registrationData(): array
    {
        $name = $this->input('name');
        $name = is_string($name) ? trim($name) : '';
        if ($name === '' || mb_strlen($name, 'UTF-8') > 100 || str_contains($name, "\0")) {
            abort(response()->json(['message' => 'Ad 1–100 simvol olmalıdır.'], 400));
        }

        $email = AuthFields::email($this->input('email'));
        if ($email === null) {
            abort(response()->json(['message' => 'Düzgün email ünvanı daxil edin.'], 400));
        }

        $password = $this->input('password');
        if (is_string($password) && preg_match('/\s/u', $password)) {
            abort(response()->json(['message' => 'Şifrədə boşluq ola bilməz'], 400));
        }
        if (AuthFields::password($password) === null) {
            abort(response()->json(['message' => 'Şifrə 8–128 simvol olmalıdır.'], 400));
        }

        return compact('name', 'email', 'password');
    }
}
