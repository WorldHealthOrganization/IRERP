import { Box, LoadingOverlay } from '@mantine/core';
import { PropsWithChildren, Suspense } from 'react';

interface SuspenseWrapperProps extends PropsWithChildren {
  isLoading?: boolean;
}

export default function SuspenseWrapper({
  children,
  isLoading = false,
}: SuspenseWrapperProps) {
  return (
    <Suspense
      fallback={
        <Box className="h-[80dvh] relative">
          <LoadingOverlay visible loaderProps={{ type: 'bars', c: 'blue.6' }} />
        </Box>
      }
    >
      <Box pos="relative">
        {children}
        <LoadingOverlay visible={isLoading} loaderProps={{ type: 'bars' }} />
      </Box>
    </Suspense>
  );
}
