import { TField, TFollowUps } from '@/validations/followup.validation';
import { Group, Stack, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

export const JuridictionScopeOldNewValue = ({ data }: { data: TFollowUps }) => {
  const fields = data?.fields || [];

  const renderField = (f: TField, index: number) => {
    const original = f?.value?.[f?.field_name as string];
    const updated = f?.updated_value?.[f?.field_name as string];

    return (
      <Group gap={0} key={index} data-testid={`field-${f.field_name}`}>
        <Text size="caption_m" fw={400}>
          {normalizeSnakeCase(f?.field_name as string)}
          {' - '}
          {updated && (
            <Text component="span" size="caption_m" fw={400} c="gray">
              {normalizeSnakeCase(String(updated))}{' '}
            </Text>
          )}
          {original && (
            <Text
              component="span"
              size="caption_m"
              fw={400}
              c="gray"
              style={{ textDecoration: 'line-through' }}
            >
              {normalizeSnakeCase(String(original))}
            </Text>
          )}
        </Text>
      </Group>
    );
  };

  return <Stack gap={0}>{fields.map(renderField)}</Stack>;
};
