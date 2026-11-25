export function readProductResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Product request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}
