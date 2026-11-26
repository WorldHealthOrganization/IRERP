import { Card, ScrollArea, SegmentedControl } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ReactElement, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

type TabItem = {
  id: string;
  label: string | ReactNode;
  content?: ReactNode | ReactElement;
} & ({ path: string } | { onClick: () => void });

interface TabProps {
  items: TabItem[];
  selected: string;
}

export default function Tabs(props: TabProps) {
  const navigate = useNavigate();

  function onTabClicked(value: string) {
    try {
      const item = props.items.find((item) => item.id === value);
      if (item) {
        if ('path' in item && item?.path) {
          navigate(item.path);
        } else if ('onClick' in item && item?.onClick) {
          item.onClick();
        }
      }
    } catch (error) {
      if (error instanceof Error && error && error.message) {
        notifications.show({
          title: 'Internal Error',
          message: error.message,
          color: 'red',
        });
      }
    }
  }

  return (
    <Card p={0} radius="xl" my="xs" className="!shadow-none">
      <ScrollArea
        type="auto"
        scrollbarSize={6}
        offsetScrollbars
        scrollHideDelay={500}
      >
        <div
          style={{
            display: 'inline-flex',
            minWidth: '100%',
            gap: 8,
          }}
        >
          <SegmentedControl
            size="lg"
            value={props.selected}
            onChange={onTabClicked}
            data={props.items.map((item) => ({
              label: item.label,
              value: item.id,
            }))}
            classNames={{
              root: '!p-1 !rounded-[var(--mantine-radius-xl)] !bg-[var(--mantine-color-gray-1)] !border-0 !shadow-none',
              indicator:
                '!rounded-[var(--mantine-radius-xl)] overflow-hidden shadow-none',
              control: 'before:hidden',
            }}
            fullWidth
            styles={{
              root: {
                flexGrow: 1,
                minWidth: 'max-content',
              },
            }}
          />
        </div>
      </ScrollArea>
    </Card>
  );
}
