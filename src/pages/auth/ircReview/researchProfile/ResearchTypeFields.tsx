import { ircResearch } from '@/validations/irc.validation';
import useIrc from '@hooks/useIrc';
import { Badge, Group, Text, useMantineTheme } from '@mantine/core';
import { useParams } from 'react-router-dom';
export default function ResearchTypeFields() {
  const theme = useMantineTheme();
  const { id } = useParams();
  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  const researchDetails =
    ircData?.data?.data?.research_info &&
    ircData?.data?.data?.research_info.length > 0
      ? (ircData?.data?.data?.research_info[0] as ircResearch)
      : ({} as ircResearch);

  return (
    <>
      <Group>
        {researchDetails?.research_type_detail &&
          researchDetails?.research_type_detail?.length > 0 &&
          researchDetails?.research_type_detail?.map((type, i) => (
            <Badge
              key={i}
              bg={theme.colors.gray[1]}
              c="black"
              fz={'caption_s'}
              fw={500}
              color="gray"
            >
              <Text size="caption_s" tt={'none'} fw={500} c={'gray'}>
                {type.name}
              </Text>
            </Badge>
          ))}
      </Group>
    </>
  );
}
