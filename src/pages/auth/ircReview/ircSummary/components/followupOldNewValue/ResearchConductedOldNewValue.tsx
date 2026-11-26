import { TField } from '@/validations/followup.validation';
import { Badge, Group, rem, Stack, Text } from '@mantine/core';

type ResearchType = {
  name: string;
  description: string;
};
const ResearchConductedOldNewValue = ({ data }: { data: TField }) => {
  return (
    <Stack gap={rem(8)} data-testid="research-conducted-container">
      <Text size="caption_m" fw={400} data-testid="research-conducted-title">
        Research Conducted
      </Text>
      <Group gap={rem(2)} data-testid="updated-research-group">
        {data?.updated_value &&
          data?.field_name &&
          (
            data?.updated_value?.[data?.field_name] as unknown as ResearchType[]
          )?.map((item, index) => (
            <Badge
              tt={'none'}
              size="sm"
              variant="default"
              key={index}
              fw={400}
              c="dimmed"
              bg={'gray.1'}
              data-testid="updated-research-badge"
            >
              {item?.name}
            </Badge>
          ))}
      </Group>
      <Group gap={rem(4)} data-testid="old-research-group">
        {data?.value &&
          data?.field_name &&
          (data?.value?.[data?.field_name] as unknown as ResearchType[])?.map(
            (item, index) => (
              <Badge
                tt={'none'}
                size="sm"
                variant="default"
                key={index}
                fw={400}
                c="dimmed"
                bg={'gray.1'}
                style={{
                  textDecoration: 'line-through',
                }}
                data-testid="old-research-badge"
              >
                {item?.name}
              </Badge>
            ),
          )}
      </Group>
    </Stack>
  );
};

export default ResearchConductedOldNewValue;
