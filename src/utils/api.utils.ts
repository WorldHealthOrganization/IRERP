import { IResponse, IResponseError } from '@/interface/api.interface';
import { notifications } from '@mantine/notifications';
import { AxiosError } from 'axios';

export function getApiError(error: unknown): IResponseError | undefined {
  if (!error) return undefined;
  if (typeof error === 'string') return { detail: error };
  if (typeof error !== 'object' || Array.isArray(error)) return undefined;

  const err = error as AxiosError<IResponse<unknown>> & IResponse<unknown>;

  if (err?.response?.data != null) return getApiError(err.response.data);

  if (err.error && typeof err.error === 'object') {
    return err.error as IResponseError;
  }

  if (Object.keys(err).length > 0) return err as unknown as IResponseError;

  return undefined;
}

export function getApiErrorMessage(error: unknown): string | undefined {
  const err = getApiError(error);
  if (!err) return undefined;
  if (err.detail) return err.detail;
  for (const value of Object.values(err)) {
    if (typeof value === 'string') return value;
    if (
      Array.isArray(value) &&
      value.length > 0 &&
      typeof value[0] === 'string'
    ) {
      return value[0];
    }
  }
  return undefined;
}

export function toastApiError(error: unknown): void {
  const err = getApiError(error);
  if (!err) return;
  notifications.show({
    color: 'red',
    title: 'Error',
    message: getApiErrorMessage(err) ?? 'Something went wrong',
  });
}
