import { UseFormReturnType } from '@mantine/form';
import { ReactNode } from 'react';

interface MantineFormWrapperProps<T> extends ReturnType<
  UseFormReturnType<T>['getInputProps']
> {
  children: (props: Omit<MantineFormWrapperProps<T>, 'children'>) => ReactNode;
}

export default function MantineFormWrapper<T extends Record<string, unknown>>({
  children: Component,
  ...rest
}: MantineFormWrapperProps<T>) {
  return <Component {...rest} />;
}
