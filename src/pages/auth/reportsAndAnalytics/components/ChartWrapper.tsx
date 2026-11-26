import { ReactNode } from 'react';
import { EmptyChartState } from './EmptyChartState';

interface ChartWrapperProps<T> {
  data: T[];
  children: ReactNode;
  emptyMessage?: string;
  height?: number | string;
  minDataLength?: number;
}

export const ChartWrapper = <T extends Record<string, unknown>>({
  data,
  children,
  emptyMessage,
  height = 300,
  minDataLength = 1,
}: ChartWrapperProps<T>) => {
  const isEmpty = !data || data.length < minDataLength;

  if (isEmpty) {
    return <EmptyChartState message={emptyMessage} height={height} />;
  }

  return <>{children}</>;
};
