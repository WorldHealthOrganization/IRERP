import { IResponseError } from '@/interface/api.interface';
import { notifications } from '@mantine/notifications';
import normalizeCamelCase from './normalizeCamelCase';
import normalizeSnakeCase from './normalizeSnakeCase';
import { isEmpty } from './objectUtils';

function getErrorMessage(error: object) {
  Object.entries(error).forEach(([key, value]) => {
    if (typeof value === 'string') {
      notifications.show({
        color: 'red',
        title: normalizeSnakeCase(normalizeCamelCase(key)),
        message: value,
      });
    } else if (Array.isArray(value)) {
      value.forEach((err) => {
        if (typeof err === 'string') {
          notifications.show({
            color: 'red',
            title: normalizeSnakeCase(normalizeCamelCase(key)),
            message: err,
          });
        }
        if (typeof err === 'object') {
          getErrorMessage(err);
        }
      });
    } else {
      notifications.show({
        title: 'Error',
        message: 'Something went wrong',
        color: 'red',
      });
    }
  });
}

export default function toastError(error: IResponseError | undefined | null) {
  if (!error) return;
  // @ts-expect-error dev mode only
  if (error === 'string') {
    if (import.meta.env.DEV)
      notifications.show({
        color: 'red',
        title: 'Error',
        message: error,
      });
    return;
  }
  if (error === undefined || error === null) return;
  if (isEmpty(error)) return;
  getErrorMessage(error);
}
