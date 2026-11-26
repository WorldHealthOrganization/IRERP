import Translation from '@components/Translation';
import UserSearchProvider from '@components/userSearch/UserSearchContext';
import { Container, Divider, rem, Stack, Text, Title } from '@mantine/core';
import MembersForm from './membersForm';
import ResearchRoleSelector from './researchRoleSelector';
import StudentResearchInfo from './studentResearchInfo';
export default function ResearchTeamFields() {
  return (
    <Container
      size="lg"
      bg="white"
      p={rem(32)}
      classNames={{
        root: 'rounded-[var(--mantine-radius-xl)]',
      }}
    >
      <Stack gap="lg">
        <Title order={5} fw={600}>
          {/* Research Team & Contact Info */}
          <Translation tkey="protocols.steps.researchTeams.title" />
        </Title>
        <Text fz="body_s" c="dimmed">
          <Translation tkey="protocols.steps.researchTeams.desc" />
        </Text>
        <Divider my="md" />
        <UserSearchProvider>
          <ResearchRoleSelector />
          <StudentResearchInfo />
          <MembersForm />
        </UserSearchProvider>
      </Stack>
    </Container>
  );
}
