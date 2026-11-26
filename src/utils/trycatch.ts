export default async function trycatch<T = unknown>(
  cb: () => Promise<T>,
): Promise<[T | null, Error | null]> {
  try {
    const response: T = await cb?.();
    return [response, null];
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('trycatch error', error);
    }
    return [null, error as Error];
  }
}
