import { Badge, Group, Text, rem } from '@mantine/core';
import { useState } from 'react';

interface IExpandableBadges {
  items: { id?: ID; name?: string }[];
  maxVisible?: number;
  maxWidth?: string | number;
}

const ExpandableBadges = ({
  items,
  maxVisible = 1,
  maxWidth = rem(400),
}: IExpandableBadges) => {
  const [expanded, setExpanded] = useState(false);
  if (!items || items.length === 0) return <Text c="dimmed">-</Text>;
  const visibleItems = expanded ? items : items.slice(0, maxVisible);
  const hasMore = items.length > maxVisible;
  return (
    <Group gap={rem(2)} maw={maxWidth} wrap="wrap">
      {visibleItems.map((item) => (
        <Badge
          key={item.id ?? item.name}
          size="sm"
          radius="sm"
          c="dimmed"
          bg="gray.1"
          maw="100%"
          style={{
            textOverflow: 'ellipsis',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            maxWidth: rem(maxVisible > 1 ? 140 : 200),
          }}
        >
          {item.name}
        </Badge>
      ))}

      {hasMore && (
        <Badge
          size="sm"
          radius="sm"
          c="blue"
          bg="blue.1"
          style={{ cursor: 'pointer' }}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? 'Show less' : `+${items.length - maxVisible} more`}
        </Badge>
      )}
    </Group>
  );
};

export default ExpandableBadges;
