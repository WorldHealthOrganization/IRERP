// components/ColumnHeaders.tsx
import { Grid, Stack, Text } from '@mantine/core';

export function PaymentSettingColumns({ columns }: { columns: string[] }) {
  return (
    <Grid>
      {columns.map((col) => (
        <Grid.Col key={col} span={3}>
          <Stack>
            <Text fz="body_s" fw={500}>
              {col}
            </Text>
          </Stack>
        </Grid.Col>
      ))}
    </Grid>
  );
}
