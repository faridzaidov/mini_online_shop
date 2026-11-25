import express from 'express';
import { authRouter } from './auth/auth.routes.js';
import { ordersRouter } from './orders/orders.routes.js';
import { productsRouter } from './products/products.routes.js';
import { handleError } from './shared/error-handler.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);
app.use(handleError);

app.listen(port, '127.0.0.1').on('listening', () => {
  console.log(`Backend: http://127.0.0.1:${port}`);
});
