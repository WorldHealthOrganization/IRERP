import { TFollowUps } from '@/validations/followup.validation';
import { Group, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { convertBoolToYesNo } from './utils/checkUpdatedValue.utils';

export default function AddressOldNewValue({ data }: { data: TFollowUps }) {
  const updatedFields = convertBoolToYesNo(data);
  const fieldOrder = [
    'is_irc_located_outside_institute',
    'country',
    'state',
    'city',
    'street_address',
  ];

  return updatedFields?.fields
    ?.slice()
    .sort(
      (a, b) =>
        fieldOrder.indexOf(a?.field_name as string) -
        fieldOrder.indexOf(b?.field_name as string),
    )
    .map((f, index) => (
      <Group gap={0} key={index} data-testid={`field-${f.field_name}`}>
        <Text size="caption_m" fw={400}>
          {normalizeSnakeCase(f?.field_name as string)}
          {' - '}
          <Text component="span" size="caption_m" fw={400} c="gray">
            {f?.updated_value?.[f?.field_name as string] &&
              normalizeSnakeCase(
                String(f?.updated_value?.[f?.field_name as string]),
              )}{' '}
            <Text
              component="span"
              size="caption_m"
              fw={400}
              c="gray"
              style={{ textDecoration: 'line-through' }}
              data-testid={`old-value-${f.field_name}`}
            >
              {f?.value?.[f?.field_name as string] &&
                normalizeSnakeCase(String(f?.value?.[f?.field_name as string]))}
            </Text>
          </Text>
        </Text>
      </Group>
    ));
}
