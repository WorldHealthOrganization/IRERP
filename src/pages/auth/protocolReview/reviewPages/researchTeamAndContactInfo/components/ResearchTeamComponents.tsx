import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import {
  Card,
  Divider,
  Flex,
  Paper,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import ProtocolReviewPageTitle from '@pages/auth/protocolReview/components/ProtocolReviewPageTitle';
import { IconCircleCheck } from '@tabler/icons-react';
import { useSelector } from 'react-redux';
import ResearchTeams from './researchTeams';
import StudentResearch from './studentResearch';

export default function ResearchTeamComponents() {
  const { research_team } = useSelector(selectProtocolReview);

  return (
    <Card radius="xxl" bg="white" p={rem(24)}>
      <Stack>
        <ProtocolReviewPageTitle titleTranslationKey="protocolReview.tabs.researchTeam.title" />
        <ReduxViewComponent
          reference="role"
          reduxState={research_team}
          type="text"
          label={
            <Translation tkey="protocolReview.tabs.researchTeam.researcherRole" />
          }
        />
        <StudentResearch />
        <Divider my="md" />
        <ResearchTeams />
        <Paper
          bg="blue.0"
          withBorder
          p="sm"
          style={{ borderColor: 'var(--mantine-color-blue-3)' }}
          radius="lg"
        >
          <Flex align="flex-start" justify="start" gap={4}>
            <ThemeIcon
              c="blue.7"
              variant="transparent"
              p={0}
              m={0}
              pos="relative"
              top={-5}
            >
              <IconCircleCheck size={24} stroke={1.5} />
            </ThemeIcon>
            <Text fz="caption_l" fw={400}>
              <Translation tkey="protocolReview.tabs.researchTeam.disclaimerText" />
            </Text>
          </Flex>
        </Paper>
      </Stack>
    </Card>
  );
}
