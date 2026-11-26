import { Badge, Flex, Group, rem, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';

type AccrediationProps = {
  id: number;
  accrediting_agency_name: string;
  year: string;
  irc_name: string;
};
const AccrediationOldNewValue = ({
  oldValue,
  newValue,
}: {
  oldValue: AccrediationProps[];
  newValue: AccrediationProps[];
}) => {
  return (
    <>
      <Flex direction="column" gap={rem(4)}>
        <Text size="caption_m" fw={400}>
          Accreditation Agency
        </Text>
        {Array.isArray(newValue) && newValue.length > 0 && (
          <Group gap={rem(6)}>
            {newValue.map((item, i) => (
              <Badge
                tt={'none'}
                size="sm"
                variant="default"
                fw={400}
                c="dimmed"
                bg={'gray.1'}
                key={i}
              >
                {normalizeSnakeCase(item?.accrediting_agency_name)}
                {`(${item?.year})`}
                {i === newValue.length - 1 ? '' : ','}
              </Badge>
            ))}
          </Group>
        )}

        {Array.isArray(oldValue) && oldValue.length > 0 && (
          <Group gap={rem(6)}>
            {oldValue.map((item, i) => (
              <Badge
                tt={'none'}
                size="sm"
                variant="default"
                fw={400}
                c="dimmed"
                bg={'gray.1'}
                key={i}
                data-testid={`old-badge-${item.id}`}
                style={{
                  textDecoration: 'line-through',
                }}
              >
                {normalizeSnakeCase(item?.accrediting_agency_name)}
                {`(${item?.year})`}
                {i === oldValue.length - 1 ? '' : ','}
              </Badge>
            ))}
          </Group>
        )}
      </Flex>
    </>
  );
};

export default AccrediationOldNewValue;
