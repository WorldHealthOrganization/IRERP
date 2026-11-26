import DiffComponent from '@components/DiffComponent';
import { Box, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

export const getComparedValue = ({
  value,
  oldValue,
  diffState = false,
}: {
  value: string | boolean;
  oldValue?: string | boolean;
  diffState?: boolean;
}) => {
  if (typeof value !== 'string' || (oldValue && typeof oldValue !== 'string')) {
    return value;
  }
  const newValueNormalized = normalizeSnakeCase(value);
  const oldValueNormalized = normalizeSnakeCase(oldValue as string);
  if (!diffState) return newValueNormalized;
  else {
    // if (!oldValueNormalized) return newValueNormalized;
    if (newValueNormalized === oldValueNormalized)
      return (
        <Box bg="blue.0" p="sm">
          <Text fz="xs" fw={500} c="blue.9">
            Unchanged
          </Text>
          {newValueNormalized}
        </Box>
      );
    return (
      <DiffComponent
        newText={newValueNormalized}
        oldText={oldValueNormalized || '-'}
      />
    );
  }
};
