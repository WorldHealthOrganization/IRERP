import { TField } from '@/validations/followup.validation';
import { TFile } from '@/validations/misc.validation';
import downloadAuthFile from '@libs/downloadAuthFile';
import { Badge, Group, rem, Stack, Text, useMantineTheme } from '@mantine/core';
import { IconFileInvoice } from '@tabler/icons-react';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

type Member = {
  appointment_date_start: string;
  appointment_date_end: string;
  appointment_letter: TFile[];
  role: string;
};

export default function MembersOldNewValue({ data: f }: { data: TField }) {
  const theme = useMantineTheme();

  return (
    <>
      <Stack gap={rem(4)}>
        <Text size="caption_m" fw={400} data-testid="role-label">
          Role
          {' - '}
          <Text
            component="span"
            size="caption_m"
            fw={400}
            c={'gray'}
            data-testid="role-updated"
          >
            {normalizeSnakeCase(
              (f.updated_value?.[f.field_name as string] as unknown as Member)
                ?.role,
            )}{' '}
            <Text
              component="span"
              size="caption_m"
              fw={400}
              c={'gray'}
              data-testid="role-old"
              style={{
                textDecoration: 'line-through',
              }}
            >
              {normalizeSnakeCase(
                (f.value?.[f.field_name as string] as unknown as Member)?.role,
              )}
            </Text>
          </Text>
        </Text>
        <Text size="caption_m" fw={400} data-testid="appointment-end-label">
          Appointment End Date
          {' - '}
          <Text
            component="span"
            size="caption_m"
            fw={400}
            c={'gray'}
            data-testid="appointment-end-updated"
          >
            {
              (f.updated_value?.[f.field_name as string] as unknown as Member)
                ?.appointment_date_end
            }{' '}
            <Text
              component="span"
              size="caption_m"
              fw={400}
              c={'gray'}
              style={{
                textDecoration: 'line-through',
              }}
              data-testid="appointment-end-old"
            >
              {
                (f.value?.[f.field_name as string] as unknown as Member)
                  ?.appointment_date_end
              }
            </Text>
          </Text>
        </Text>
        <Text size="caption_m" fw={400} data-testid="appointment-start-label">
          Appointment Start Date
          {' - '}
          <Text
            component="span"
            size="caption_m"
            fw={400}
            c={'gray'}
            data-testid="appointment-start-updated"
          >
            {
              (f.updated_value?.[f.field_name as string] as unknown as Member)
                ?.appointment_date_start
            }{' '}
            <Text
              component="span"
              size="caption_m"
              fw={400}
              c={'gray'}
              style={{
                textDecoration: 'line-through',
              }}
              data-testid="appointment-start-old"
            >
              {
                (f.value?.[f.field_name as string] as unknown as Member)
                  ?.appointment_date_start
              }
            </Text>
          </Text>
        </Text>
        <Group gap={rem(8)}>
          <Text
            size="caption_m"
            fw={400}
            data-testid="appointment-letter-label"
          >
            Appointment Letter
            {' - '}
          </Text>
          <Badge
            onClick={() => {
              downloadAuthFile(
                (f.updated_value?.[f.field_name as string] as unknown as Member)
                  ?.appointment_letter[0]?.file as string,
              );
            }}
            color="gray"
            bg={theme.colors.blue[1]}
            radius={8}
            leftSection={
              <IconFileInvoice size={16} color={theme.colors.blue[10]} />
            }
            style={{
              cursor: 'pointer',
              borderColor: theme.colors.blue[7],
              borderWidth: '1px',
            }}
            size="lg"
            fz={'caption_s'}
            fw={500}
            c={'black'}
            tt={'none'}
            data-testid="appointment-letter-new"
          >
            New Appointment Letter
          </Badge>
          <Badge
            onClick={() => {
              downloadAuthFile(
                (f.value?.[f.field_name as string] as unknown as Member)
                  ?.appointment_letter[0]?.file as string,
              );
            }}
            color="gray"
            bg={theme.colors.orange[1]}
            radius={8}
            leftSection={
              <IconFileInvoice size={16} color={theme.colors.orange[10]} />
            }
            style={{
              cursor: 'pointer',
              borderColor: theme.colors.orange[7],
              borderWidth: '1px',
            }}
            size="lg"
            fz={'caption_s'}
            fw={500}
            c={'black'}
            tt={'none'}
            data-testid="appointment-letter-old"
          >
            Old Appointment Letter
          </Badge>
        </Group>
      </Stack>
    </>
  );
}
