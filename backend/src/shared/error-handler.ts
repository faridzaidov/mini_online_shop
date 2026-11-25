import type { ErrorRequestHandler } from 'express';

export const handleError: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof URIError) {
    response.status(400).json({ message: 'Sorğunun URL formatı yanlışdır.' });
    return;
  }

  console.error(
    'Sorğu icra edilərkən gözlənilməz xəta baş verdi.',
    error instanceof Error ? error.name : undefined,
  );
  response.status(500).json({ message: 'Daxili server xətası.' });
};
