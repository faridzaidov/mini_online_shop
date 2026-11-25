import type { Request, Response } from 'express';
import { loginUser, registerUser } from './auth.service.js';
import { validateLogin, validateRegistration } from './auth.validation.js';

export async function register(request: Request, response: Response) {
  const input = validateRegistration(request.body);
  if (!input.data) {
    response.status(400).json({ message: input.message });
    return;
  }

  const user = await registerUser(input.data);
  if (!user) {
    response
      .status(409)
      .json({ message: 'Bu email artıq qeydiyyatdan keçib.' });
    return;
  }

  response.status(201).json({ user });
}

export async function login(request: Request, response: Response) {
  const input = validateLogin(request.body);
  const result = input && (await loginUser(input));

  if (!result) {
    response.status(401).json({ message: 'Email və ya şifrə yanlışdır.' });
    return;
  }

  response.set('Cache-Control', 'no-store').json(result);
}
