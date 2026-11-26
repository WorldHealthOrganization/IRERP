import useTranslation from '@hooks/useTranslation';
import {
  Button,
  Flex,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import {
  IconArrowRight,
  IconHourglassHigh,
  IconPlayerPlay,
} from '@tabler/icons-react';
import { ReactNode } from 'react';
import { WORKFLOW } from './WorkflowStep';

export interface INextStepAction {
  label: ReactNode;
  onClick: () => void;
}

export const scrollToStep = (id: string) =>
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function NextStepCard({
  message,
  action,
  waiting = false,
}: {
  message: ReactNode;
  action?: INextStepAction;
  waiting?: boolean;
}) {
  const { t } = useTranslation();
  const color = waiting ? 'gray' : 'blue';
  return (
    <Paper
      radius="lg"
      p={{ base: 'sm', sm: 'md' }}
      bg={waiting ? 'gray.0' : 'blue.0'}
      data-testid="next-step-card"
      data-waiting={waiting}
      style={{ borderLeft: `${rem(5)} solid var(--mantine-color-${color}-6)` }}
    >
      <Flex
        direction={{ base: 'column', sm: 'row' }}
        justify="space-between"
        align={{ base: 'stretch', sm: 'center' }}
        gap="md"
      >
        <Group gap="md" wrap="nowrap" align="flex-start" style={{ flex: 1 }}>
          <ThemeIcon size={36} radius="xl" color={color} variant="light">
            {waiting ? (
              <IconHourglassHigh size={20} />
            ) : (
              <IconPlayerPlay size={18} />
            )}
          </ThemeIcon>
          <Stack gap={2} style={{ minWidth: 0 }}>
            <Text fz="caption_m" fw={500} c={`${color}.8`} tt="uppercase">
              {t(`${WORKFLOW}.${waiting ? 'waiting' : 'nextStep'}`)}
            </Text>
            <Text fz="body_s" c="dark.8">
              {message}
            </Text>
          </Stack>
        </Group>
        {action && (
          <Button
            fw={500}
            fz="body_s"
            w={{ base: '100%', sm: 'fit-content' }}
            rightSection={<IconArrowRight size={16} />}
            onClick={action.onClick}
            data-testid="next-step-action"
          >
            {action.label}
          </Button>
        )}
      </Flex>
    </Paper>
  );
}
