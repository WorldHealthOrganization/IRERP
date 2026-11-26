import { TFollowUps } from '@/validations/followup.validation';
import { Badge, Group, rem, Stack, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

const ResearchScopeOldNewValue = ({ data }: { data: TFollowUps }) => {
  const oldValue: Record<string, boolean>[] = [];
  const newValue: Record<string, boolean>[] = [];

  function _transformToBool(
    value: Record<string, string | number | boolean> | undefined,
  ): Record<string, boolean> {
    const updatedVal = Object.entries(value ?? {}).map(([key, val]) => [
      key,
      typeof val === 'string' && val.toLowerCase() === 'yes'
        ? true
        : typeof val === 'string' && val.toLowerCase() === 'no'
          ? false
          : val,
    ]);
    return Object.fromEntries(updatedVal);
  }

  data?.fields?.map((item) => {
    oldValue.push(_transformToBool(item?.value));
    newValue.push(
      Object.keys(item?.updated_value ?? ({} as Record<string, boolean>))
        .length > 0
        ? _transformToBool(item?.updated_value)
        : _transformToBool(item?.form_value),
    );
  });

  return (
    <>
      <Stack gap={rem(8)} data-testid="research-scope-container">
        <Text size="caption_m" fw={400} data-testid="research-scope-title">
          Research Scope
        </Text>
        <Group gap={rem(2)} data-testid="new-scope-group">
          {newValue?.map((item, index) =>
            Object.keys(item).map(
              (key, keyIndex) =>
                item[key] === true && (
                  <Badge
                    key={`${index}-${keyIndex}`}
                    tt={'none'}
                    size="sm"
                    variant="default"
                    fw={400}
                    c="dimmed"
                    bg={'gray.1'}
                    data-testid="new-scope-badge"
                  >
                    {normalizeSnakeCase(key)}
                  </Badge>
                ),
            ),
          )}
        </Group>
        <Group gap={rem(2)} data-testid="old-scope-group">
          {oldValue?.map((item, index) =>
            Object.keys(item).map(
              (key, keyIndex) =>
                item[key] === true && (
                  <Badge
                    key={`${index}-${keyIndex}`}
                    tt={'none'}
                    size="sm"
                    variant="default"
                    fw={400}
                    c="dimmed"
                    bg={'gray.1'}
                    style={{
                      textDecoration: 'line-through',
                    }}
                    data-testid="old-scope-badge"
                  >
                    {normalizeSnakeCase(key)}
                  </Badge>
                ),
            ),
          )}
        </Group>
      </Stack>
    </>
  );
};

export default ResearchScopeOldNewValue;
