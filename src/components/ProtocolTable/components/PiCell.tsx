import { IProtocolListItem } from '@/interface/protocol.interface';
import {
  ActionIcon,
  Avatar,
  Group,
  rem,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { IconMail, IconPhone } from '@tabler/icons-react';
import HoverText from './HoverText';
import { initials, softTint } from './ReviewProgressCell';

// A different tint per PI so several PIs are easy to tell apart
const PI_COLORS = ['blue', 'purple', 'teal', 'orange', 'green', 'cyan'];

function ContactIcon({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Tooltip label={label} withArrow openDelay={100}>
      <ActionIcon
        component="a"
        href={href}
        size={18}
        variant="subtle"
        color="gray"
        aria-label={label}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        {icon}
      </ActionIcon>
    </Tooltip>
  );
}

/**
 * Every PI on two compact lines: initials, name and contact icons, then the
 * affiliation (full on hover). Email and phone show on hover and open the
 * mail / phone app.
 */
type TInvestigator = IProtocolListItem['primary_investigators'][number];

export default function PiCell({
  investigators,
}: {
  /** Tables without full PI details pass what they have (e.g. only the name) */
  investigators?: Partial<TInvestigator>[] | null;
}) {
  if (!Array.isArray(investigators) || investigators.length === 0) {
    return (
      <Text fz="caption_l" c="dimmed">
        -
      </Text>
    );
  }

  return (
    <Stack gap={8} miw={rem(180)} maw={rem(240)} data-testid="pi-cell">
      {investigators.map((pi, index) => {
        const affiliation = Array.isArray(pi?.affiliation)
          ? // "Institute, District" names, so separated with semicolons
            pi.affiliation.filter(Boolean).join('; ')
          : '';
        return (
          <Group key={pi?.id ?? index} gap={8} wrap="nowrap" align="center">
            <Avatar
              size={26}
              radius="xl"
              styles={softTint(PI_COLORS[index % PI_COLORS.length])}
              fz={10}
              fw={600}
            >
              {initials(pi?.fullname || '-')}
            </Avatar>
            <Stack gap={0} style={{ minWidth: 0, flex: 1 }}>
              <Group gap={2} wrap="nowrap">
                <Text fz="caption_l" fw={600} c="gray.9" truncate>
                  {pi?.fullname || '-'}
                </Text>
                {pi?.email && (
                  <ContactIcon
                    href={`mailto:${pi.email}`}
                    label={pi.email}
                    icon={<IconMail size={13} />}
                  />
                )}
                {pi?.phone && (
                  <ContactIcon
                    href={`tel:${pi.phone}`}
                    label={pi.phone}
                    icon={<IconPhone size={13} />}
                  />
                )}
              </Group>
              {affiliation && (
                <HoverText
                  text={affiliation}
                  lines={1}
                  maw={200}
                  fz="xs"
                  c="dimmed"
                />
              )}
            </Stack>
          </Group>
        );
      })}
    </Stack>
  );
}
