import { TField, TFollowUps } from '@/validations/followup.validation';
import { Box, Group, Stack, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

export const ResearchActivityOldNewValue = ({ data }: { data: TFollowUps }) => {
  const fields = data?.fields || [];

  const renderField = (f: TField, index: number) => {
    const original = String(f?.value?.[f?.field_name as string]);
    const updated = String(f?.updated_value?.[f?.field_name as string]);

    return (
      <Group gap={0} key={index} wrap="wrap">
        <Text size="caption_m" fw={400}>
          {normalizeSnakeCase(f?.field_name as string)}
          {' - '}
        </Text>
        <Box>
          {f?.field_name === 'is_teaching_facility' ? (
            <Group gap="xs" ml="xs">
              {updated && updated !== 'null' && updated !== 'undefined' && (
                <Text size="caption_m" fw={400} c="gray">
                  {updated === 'true' ? 'Yes' : 'No'}{' '}
                </Text>
              )}
              {original && original !== 'null' && updated !== 'undefined' && (
                <Text
                  size="caption_m"
                  fw={400}
                  c="gray"
                  style={{ textDecoration: 'line-through' }}
                >
                  {original === 'true' ? 'Yes' : 'No'}
                </Text>
              )}
            </Group>
          ) : (
            <Group gap="xs" ml="xs">
              {updated && updated !== 'null' && updated !== 'undefined' && (
                <Text size="caption_m" fw={400} c="gray">
                  {normalizeSnakeCase(updated)}{' '}
                </Text>
              )}
              {original && original !== 'null' && updated !== 'undefined' && (
                <Text
                  size="caption_m"
                  fw={400}
                  c="gray"
                  style={{ textDecoration: 'line-through' }}
                >
                  {normalizeSnakeCase(original)}
                </Text>
              )}
            </Group>
          )}
        </Box>
      </Group>
    );
  };

  return <Stack gap="xs">{fields.map(renderField)}</Stack>;
};
