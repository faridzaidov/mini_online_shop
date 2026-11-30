import express from 'express';
import cors from 'cors';
import { authRouter } from './auth/auth.routes.js';
import { ordersRouter } from './orders/orders.routes.js';
import { productsRouter } from './products/products.routes.js';
import { handleError } from './shared/error-handler.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const host = process.env.RENDER ? '0.0.0.0' : '127.0.0.1';
const frontendOrigin = process.env.FRONTEND_ORIGIN;

if (frontendOrigin) {
  app.use(cors({ origin: frontendOrigin }));
}

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);
app.use(handleError);

app.listen(port, host).on('listening', () => {
  console.log(`Backend: http://${host}:${port}`);
});
