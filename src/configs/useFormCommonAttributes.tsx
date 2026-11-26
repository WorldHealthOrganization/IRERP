import { UseFormInput } from '@mantine/form';

export const useFormCommonAttributes = <T,>(): Partial<UseFormInput<T>> => ({
  mode: 'controlled',
  validateInputOnBlur: true,
});
