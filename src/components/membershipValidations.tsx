import { IResponse } from '@/interface/api.interface';
import { IRCMemberShipValidationValue } from '@/validations/irc.validation';
import useFetch from '@hooks/useFetch';
import { Badge, Grid, HoverCard, rem, Text } from '@mantine/core';
import { IconAlertTriangle, IconCircleCheck } from '@tabler/icons-react';

export default function MemberShipValidations({ id }: { id: ID }) {
  const membershipValidation = useFetch<
    'get',
    IResponse<{ [key: string]: IRCMemberShipValidationValue }>
  >(`/irc/${id}/membership-validation`, 'get', {
    enabled: !!id,
  });
  return (
    <Grid
      p="sm"
      style={(theme) => ({
        border: '1px solid var(--mantine-color-gray-3)',
        borderRadius: theme.radius.xl,
      })}
      data-testid="membership-validations"
    >
      {Object.entries(
        (
          membershipValidation?.data as IResponse<{
            [key: string]: IRCMemberShipValidationValue;
          }>
        )?.data || {},
      ).map(([key, validation]) => (
        <Grid.Col span={{ base: 12, xs: 6, sm: 4 }} key={key}>
          <HoverCard width={200} shadow="md">
            <HoverCard.Target>
              <Badge
                w={{ base: '100%', sm: 'fit-content' }}
                bg={validation.is_valid ? 'green.1' : 'red.1'}
                c={validation.is_valid ? 'green.10' : 'red.10'}
                variant="light"
                fw={400}
                // size="sm"
                leftSection={
                  validation.is_valid ? (
                    <IconCircleCheck size={14} stroke={2} />
                  ) : (
                    <IconAlertTriangle size={14} stroke={2} />
                  )
                }
                style={{
                  textTransform: 'none',
                }}
              >
                {validation.description}
              </Badge>
            </HoverCard.Target>
            <HoverCard.Dropdown>
              <Text size="caption_m" mb={rem(2)} fw={500}>
                {validation.description}
              </Text>
              <Text size="caption_m" fw={400} c={'gray'}>
                {validation.tooltip}
              </Text>
              {/* {Array.isArray(validation.errors) &&
                validation.errors.map((error, i) => (
                  <Text key={i} fz="xs" c="dimmed">
                    {error}
                  </Text>
                ))} */}
            </HoverCard.Dropdown>
          </HoverCard>
        </Grid.Col>
      ))}
    </Grid>
  );
}
