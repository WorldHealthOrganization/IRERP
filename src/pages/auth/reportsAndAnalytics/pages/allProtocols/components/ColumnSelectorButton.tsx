import {
  Button,
  Combobox,
  Group,
  Switch,
  Text,
  useCombobox,
} from '@mantine/core';
import { IconColumns } from '@tabler/icons-react';
import { Table } from '@tanstack/react-table';
import { useState } from 'react';

interface ColumnSelectorButtonProps {
  tableInstance: Table<unknown> | null;
  columnSelector: {
    pick?: string[];
    defaultColumns?: string[];
  };
}

export default function ColumnSelectorButton({
  tableInstance,
  columnSelector,
}: ColumnSelectorButtonProps) {
  const [, forceUpdate] = useState({});
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  return (
    <Combobox store={combobox} width={250} position="bottom-end" withArrow>
      <Combobox.Target>
        <Button
          variant="default"
          size="xs"
          radius={'md'}
          leftSection={<IconColumns size={16} />}
          onClick={() => combobox.toggleDropdown()}
        >
          Columns
        </Button>
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>
          {tableInstance?.getAllLeafColumns().map((column) => {
            if (columnSelector.pick && !columnSelector.pick.includes(column.id))
              return null;
            return (
              <Combobox.Option
                value={column.id}
                key={column.id}
                disabled={columnSelector.defaultColumns?.includes(column.id)}
                onClick={() => {
                  column.toggleVisibility();
                  // Use setTimeout to ensure toggle completes before re-render
                  setTimeout(() => forceUpdate({}), 0);
                }}
              >
                <Group justify="space-between">
                  <Text size="sm">
                    {/* @ts-expect-error - fix later */}
                    {column?.columnDef?.header}
                  </Text>
                  <Switch
                    readOnly
                    size="xs"
                    checked={column.getIsVisible()}
                    style={{ pointerEvents: 'none' }}
                    disabled={columnSelector.defaultColumns?.includes(
                      column.id,
                    )}
                  />
                </Group>
              </Combobox.Option>
            );
          })}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
