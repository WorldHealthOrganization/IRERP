import { Badge, Text, rem, useMantineTheme } from '@mantine/core';
import {
  IconOctagonMinus,
  IconRosetteDiscountCheckFilled,
} from '@tabler/icons-react';

const MemberStatusBadge = ({ active }: { active?: boolean }) => {
  const theme = useMantineTheme();

  return (
    <Badge
      size={rem(24)}
      radius="lg"
      px={rem(12)}
      tt="capitalize"
      variant="filled"
      bg={active ? theme.colors.green[2] : theme.colors.red[2]}
      leftSection={
        active ? (
          <IconRosetteDiscountCheckFilled
            color={theme.colors.green[10]}
            size={15}
          />
        ) : (
          <IconOctagonMinus color={theme.colors.red[10]} size={15} />
        )
      }
    >
      <Text
        size="xs"
        c={active ? theme.colors.green[10] : theme.colors.red[10]}
        fw={500}
        ta="center"
      >
        {active ? 'Active' : 'Inactive'}
      </Text>
    </Badge>
  );
};

export default MemberStatusBadge;
