import {
  Button,
  ButtonProps,
  HoverCard,
  HoverCardDropdownProps,
  HoverCardProps,
  Text,
  rem,
} from '@mantine/core';
import { ComponentPropsWithoutRef, ReactNode } from 'react';

interface HoverButtonProps {
  disabled?: boolean;
  label: ReactNode;
  hoverText: ReactNode;
  buttonProps?: ButtonProps & ComponentPropsWithoutRef<'button'>;
  hoverCardProps?: HoverCardProps;
  hoverCardDropdownProps?: HoverCardDropdownProps;
  hideButton?: boolean;
}

export default function HoverButton({
  disabled = false,
  label,
  hoverText,
  buttonProps,
  hoverCardProps,
  hoverCardDropdownProps,
  hideButton,
}: HoverButtonProps) {
  if (hideButton) {
    return;
  }
  return (
    <HoverCard
      withArrow
      width={rem(200)}
      disabled={!disabled}
      {...hoverCardProps}
    >
      <HoverCard.Target>
        <span style={{ display: 'inline-block' }}>
          <Button
            type="button"
            disabled={disabled}
            w="fit-content"
            fw={500}
            fz="body_s"
            {...buttonProps}
          >
            {label}
          </Button>
        </span>
      </HoverCard.Target>

      <HoverCard.Dropdown p={rem(12)} {...hoverCardDropdownProps}>
        {typeof hoverText === 'string' ? (
          <Text fz="caption_m" fw={500} c="dimmed">
            {hoverText}
          </Text>
        ) : (
          hoverText
        )}
      </HoverCard.Dropdown>
    </HoverCard>
  );
}
