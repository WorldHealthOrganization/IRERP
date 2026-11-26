import useIrc from '@hooks/useIrc';
import { Badge, Group, rem, Stack, Text, useMantineTheme } from '@mantine/core';
import { useParams } from 'react-router-dom';
export default function AccrediatingFields() {
  const { id } = useParams();
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const theme = useMantineTheme();

  return (
    <>
      <Stack gap={rem(8)} p={0}>
        <Text size="caption_l" fw={500}>
          Accrediting Agencies
        </Text>
        <Group gap={rem(4)}>
          {Array.isArray(ircDetails?.data?.data?.accreditation) &&
          ircDetails?.data?.data?.accreditation.length > 0 ? (
            ircDetails?.data?.data?.accreditation.map((accrediate) => (
              <Badge
                variant="filled"
                bg="gray.1"
                key={accrediate.id}
                tt="none"
                radius={theme.radius.md}
              >
                <Text c="dimmed" fw={500} fz="caption_m">
                  {accrediate.accrediting_agency_name}, {accrediate.year}
                </Text>
              </Badge>
            ))
          ) : (
            <Text>-</Text>
          )}
        </Group>
      </Stack>
    </>
  );
}
