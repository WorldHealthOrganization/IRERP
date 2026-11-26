import {
  Box,
  Button,
  Divider,
  Drawer,
  Group,
  Stack,
  Text,
  rem,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconDownload, IconFilter } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { ReportFrameProps } from '../reports.interface';
import Filters from './filter';

export default function ReportFrame({
  title,
  subtitle,
  printMeta,
  chart,
  summary,
  tabs,
  inlineFilter,
}: ReportFrameProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [filterOpen, { open: openFilters, close: closeFilters }] =
    useDisclosure(false);

  const handlePrint = useReactToPrint({
    contentRef,
  });

  return (
    <Stack gap="xl">
      {/* Header Section */}
      <Group justify="space-between" align="flex-start">
        <Box>
          <Text size="xl" fw={600} mb={4}>
            {title}
          </Text>
          <Text size="sm" c="dimmed">
            {subtitle}
          </Text>
        </Box>
        <Group>
          {!inlineFilter && (
            <Button
              variant="default"
              size="xs"
              radius={'md'}
              leftSection={<IconFilter size={16} />}
              onClick={openFilters}
            >
              Filters
            </Button>
          )}
          <Button
            variant="default"
            size="xs"
            radius={'md'}
            leftSection={<IconDownload size={16} />}
            onClick={handlePrint}
          >
            Export
          </Button>
        </Group>
      </Group>
      {inlineFilter && <Filters variant="inline" />}
      {/* Summary Section */}
      {summary && <Box>{summary}</Box>}

      {/* Tabs Section */}
      {tabs && <Box>{tabs}</Box>}

      {/* Content Section (Printable) */}
      <div ref={contentRef} className="print:p-4">
        {printMeta && (
          <Box className="hidden print:block border-b mb-4 p-4">
            <Text fz={rem(24)} fw={500} ta="center">
              {printMeta.title}
            </Text>
            <Text fz={rem(18)} c="dimmed" ta="center">
              {printMeta?.description}
            </Text>
            <Divider my="md" />
            <Text className="print:text-neutral-600" fz={rem(14)} ta="end">
              Printed on {dayjs().format('YYYY-MM-DD hh:mm A')}
            </Text>
          </Box>
        )}
        <Stack gap="xl">
          {/* Chart Section */}
          {chart && <Box>{chart}</Box>}
        </Stack>
      </div>
      {!inlineFilter && (
        <Drawer
          opened={filterOpen}
          onClose={closeFilters}
          position="right"
          size="sm"
          withCloseButton={false}
        >
          <Filters closeDrawer={closeFilters} />
        </Drawer>
      )}
    </Stack>
  );
}
