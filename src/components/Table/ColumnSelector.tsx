import {
  Button,
  Combobox,
  Group,
  rem,
  Switch,
  Text,
  useCombobox,
} from '@mantine/core';
import { IconChevronDown, IconColumns2 } from '@tabler/icons-react';
import { Table } from '@tanstack/react-table';
import { ReactNode } from 'react';

export interface ColumnSelectorProps<T> {
  table: Table<T> | null;
  label: string | ReactNode;
  onOptionChecked?: (value: string, checked: boolean) => void;
  pick?: string[];
  defaultColumns?: string[];
}

export default function ColumnSelector<T>({
  table,
  label,
  pick,
  defaultColumns = [],
}: ColumnSelectorProps<T>) {
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  return (
    <Combobox store={combobox} width={250} position="bottom-start" withArrow>
      <Combobox.Target>
        <Button
          variant="outline"
          onClick={() => combobox.toggleDropdown()}
          fz="caption_l"
          fw={500}
          leftSection={<IconColumns2 size="18px" />}
          rightSection={<IconChevronDown size="18px" />}
          my={rem(16)}
          size="sm"
        >
          {label}
        </Button>
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>
          {table?.getAllLeafColumns().map((column) => {
            if (pick && !pick.includes(column.id)) return null;
            return (
              <Combobox.Option
                value={column.id}
                key={column.id}
                disabled={defaultColumns.includes(column.id)}
                onClick={() => column.toggleVisibility()}
              >
                <Group justify="space-between">
                  <Text fz="caption_l" c="gray.12">
                    {/* @ts-expect-error - fix later */}
                    {column?.columnDef?.header}
                  </Text>
                  <Switch
                    readOnly
                    size="xs"
                    checked={column.getIsVisible()}
                    style={{
                      pointerEvents: 'none',
                    }}
                    disabled={defaultColumns.includes(column.id)}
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
