import Translation from '@components/Translation';
import { Container, Divider, rem, Text, Title } from '@mantine/core';
import AboutYourResearchTitleFields from './aboutYourResearchTitleFields';
import Introduction from './introduction';
import ProposolAbstractFields from './proposolAbstractFields';
import ResearchDomainSelector from './researchDomainSelector';
import SecondaryIdentifyingNumbers from './secondaryIdentifyingNumbers';

export default function AboutYourResearchFields() {
  return (
    <Container size="lg" bg="white" p={rem(32)}>
      <Title order={5} fw={600}>
        <Translation tkey="protocols.steps.aboutYourResearch.title" />
      </Title>
      <Text fz="body_s" c="dimmed">
        <Translation tkey="protocols.steps.aboutYourResearch.desc" />
      </Text>
      <Divider my={rem(16)} />
      <AboutYourResearchTitleFields />
      <ProposolAbstractFields />
      <ResearchDomainSelector />
      <SecondaryIdentifyingNumbers />
      <Introduction />
    </Container>
  );
}
