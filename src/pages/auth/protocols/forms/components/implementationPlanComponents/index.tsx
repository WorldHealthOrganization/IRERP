import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormGroupField from '@components/Form/ReduxFields/ReduxFormGroupField';
import Translation from '@components/Translation';
import { Container, Divider, rem, Stack, Text, Title } from '@mantine/core';
import { useSelector } from 'react-redux';
import CountryRecruiment from './countryRecruiment';
import ProjectTimeline from './projectTimeline';
import ResearchSites from './researchSites';

export default function ImplementationPlanFields() {
  const {
    form: { implementation_plan },
  } = useSelector(selectProtocol);
  return (
    <Container
      size="lg"
      bg="white"
      p="md"
      classNames={{
        root: 'rounded-[var(--mantine-radius-xl)]',
      }}
    >
      <Stack gap="md">
        <Title order={5} fw={600}>
          <Translation tkey="protocols.steps.implementationPlan.title" />
        </Title>
        <Text fz="body_s" c="dimmed">
          <Translation tkey="protocols.steps.implementationPlan.desc" />
        </Text>
        <Divider my={rem(16)} />
        <ProjectTimeline />
        <ReduxFormGroupField
          reference="countries_of_recruitment_section"
          reduxState={implementation_plan}
          label={<></>}
        >
          <CountryRecruiment />
          <Divider my="sm" />
          <ResearchSites />
        </ReduxFormGroupField>
      </Stack>
    </Container>
  );
}
