import { Button, ButtonProps } from '@mantine/core';
import { IconFilterOff } from '@tabler/icons-react';

interface ClearFilterButtonProps extends ButtonProps {
  onClick: () => void;
}

export default function ClearFilterButton({
  onClick,
  size = 'sm',
  ...props
}: ClearFilterButtonProps) {
  return (
    <Button
      variant="subtle"
      color="gray"
      size={size}
      leftSection={<IconFilterOff size={14} />}
      onClick={onClick}
      {...props}
    >
      Clear Filters
    </Button>
  );
}
