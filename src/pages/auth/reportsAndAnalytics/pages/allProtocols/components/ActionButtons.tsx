import { Badge, Button, Group } from '@mantine/core';
import { IconFilter, IconRefresh } from '@tabler/icons-react';
import { Table } from '@tanstack/react-table';
import ColumnSelectorButton from './ColumnSelectorButton';
import ExportExcel from './exportExcel';

interface ActionButtonsProps {
  onFiltersClick: () => void;
  onRefresh: () => void;
  tableInstance: Table<unknown> | null;
  columnSelector: {
    pick?: string[];
    defaultColumns?: string[];
  };
  activeFilterCount?: number;
}

export default function ActionButtons({
  onFiltersClick,
  onRefresh,
  tableInstance,
  columnSelector,
  activeFilterCount = 0,
}: ActionButtonsProps) {
  return (
    <Group gap="sm">
      <Button
        variant="filled"
        size="xs"
        radius={'md'}
        leftSection={<IconFilter size={16} />}
        onClick={onFiltersClick}
      >
        Filters
        {activeFilterCount > 0 && (
          <Badge
            ml="xs"
            p={2}
            px={6}
            fz="xs"
            fw={500}
            radius="lg"
            bg="blue.7"
            c="white"
          >
            {activeFilterCount}
          </Badge>
        )}
      </Button>

      <ColumnSelectorButton
        tableInstance={tableInstance}
        columnSelector={columnSelector}
      />

      <ExportExcel />

      <Button
        variant="default"
        size="xs"
        radius={'md'}
        px="xs"
        onClick={onRefresh}
      >
        <IconRefresh size={16} />
      </Button>
    </Group>
  );
}
