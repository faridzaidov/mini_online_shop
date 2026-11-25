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

  if (
    error instanceof SyntaxError &&
    'type' in error &&
    error.type === 'entity.parse.failed'
  ) {
    response.status(400).json({ message: 'Sorğunun JSON formatı yanlışdır.' });
    return;
  }

  if (
    error instanceof Error &&
    'type' in error &&
    error.type === 'entity.too.large'
  ) {
    response.status(413).json({ message: 'Sorğunun məzmunu həddən böyükdür.' });
    return;
  }

  console.error(
    'Sorğu icra edilərkən gözlənilməz xəta baş verdi.',
    error instanceof Error ? error.name : undefined,
  );
  response.status(500).json({ message: 'Daxili server xətası.' });
};
