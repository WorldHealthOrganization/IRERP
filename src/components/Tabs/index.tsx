import {
  Tabs as MantineTabs,
  TabsProps as MantineTabsProps,
  rem,
} from '@mantine/core';
import { ReactNode, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

interface TabItem {
  value: string;
  label: string;
  content: ReactNode;
}

interface CustomTabsProps extends Omit<MantineTabsProps, 'children'> {
  items: TabItem[];
}

export default function CustomTabs({ items, ...props }: CustomTabsProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (!searchParams.get('tab')) {
      setSearchParams((prev) => ({ ...prev, tab: items[0].value }));
    }
  }, [searchParams]);

  return (
    <MantineTabs
      defaultValue={items[0].value}
      {...props}
      value={searchParams.get('tab')}
      onChange={(value) => setSearchParams((prev) => ({ ...prev, tab: value }))}
    >
      <MantineTabs.List bg="gray.2" justify="space-between" p={rem(10)}>
        {items.map((item) => (
          <MantineTabs.Tab key={item.value} value={item.value}>
            {item.label}
          </MantineTabs.Tab>
        ))}
      </MantineTabs.List>
      {items.map((item) => (
        <MantineTabs.Panel key={item.value} value={item.value}>
          {item.content}
        </MantineTabs.Panel>
      ))}
    </MantineTabs>
  );
}
