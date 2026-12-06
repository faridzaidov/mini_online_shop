<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function rules(): array
    {
        return [];
    }

    public function credentials(): ?array
    {
        $email = AuthFields::email($this->input('email'));
        $password = AuthFields::password($this->input('password'));

        return $email !== null && $password !== null ? compact('email', 'password') : null;
    }
}
