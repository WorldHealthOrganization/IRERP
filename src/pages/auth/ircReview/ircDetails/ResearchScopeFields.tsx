import useIrc from '@hooks/useIrc';
import { Badge, Group, Stack, Text, useMantineTheme } from '@mantine/core';
import { useParams } from 'react-router-dom';

const ResearchScopeFields = () => {
  const theme = useMantineTheme();
  const { id } = useParams();
  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  return (
    <>
      <Stack gap="xs">
        <Text size="caption_l" fw={500}>
          Research Scope
        </Text>
        <Group>
          {ircData?.data?.data?.scope_non_intervention ? (
            <Badge
              bg={theme.colors.gray[1]}
              c="black"
              fz={'caption_s'}
              fw={500}
              color="gray"
              radius={theme.radius.md}
            >
              <Text fz="caption_l" fw={500} c={'gray'} tt={'none'}>
                Non-intervention
              </Text>
            </Badge>
          ) : (
            ''
          )}
          {ircData?.data?.data?.scope_intervention && (
            <Badge
              bg={theme.colors.gray[1]}
              c="black"
              fz={'caption_s'}
              fw={500}
              color="gray"
              radius={theme.radius.md}
            >
              <Text size="caption_l" fw={500} c={'gray'} tt={'none'}>
                Intervention (clinical trial)
              </Text>
            </Badge>
          )}
        </Group>
      </Stack>
    </>
  );
};

export default ResearchScopeFields;
