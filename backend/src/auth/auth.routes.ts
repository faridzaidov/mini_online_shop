import { json, Router } from 'express';
import { login, register } from './auth.controller.js';

export const authRouter = Router();
const parseJson = json({ limit: '16kb' });

authRouter.post('/register', parseJson, register);
authRouter.post('/login', parseJson, login);
