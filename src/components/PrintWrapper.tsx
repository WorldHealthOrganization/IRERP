import {
  Box,
  Button,
  Divider,
  Flex,
  Text,
  ThemeIcon,
  rem,
} from '@mantine/core';
import { IconPrinter } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { PropsWithChildren, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

export default function PrintWrapper({
  children,
  meta,
}: PropsWithChildren<{
  meta?: {
    title?: string;
    description?: string;
  };
}>) {
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const contentRef = useRef<HTMLDivElement>(null);
  const reactToPrintFn = useReactToPrint({
    contentRef,
  });
  return (
    <Box pos="relative">
      <Box ref={contentRef} className="print:p-4">
        {meta && (
          <Box className="hidden print:block  border-b mb-4 p-4">
            <Text fz={rem(24)} fw={500} ta="center">
              {meta.title}
            </Text>
            <Text fz={rem(18)} c="dimmed" ta="center">
              {meta?.description}
            </Text>
            <Divider my="md" />
            <Text className="print:text-neutral-600" fz={rem(14)} ta="end">
              Printed on {dayjs().format(dateFormat)}
            </Text>
          </Box>
        )}
        {children}
      </Box>
      <Flex mt="md" justify="flex-end">
        <Button
          size="md"
          onClick={reactToPrintFn}
          leftSection={
            <ThemeIcon size="sm" variant="transparent" color="white">
              <IconPrinter />
            </ThemeIcon>
          }
        >
          Print
        </Button>
      </Flex>
    </Box>
  );
}
