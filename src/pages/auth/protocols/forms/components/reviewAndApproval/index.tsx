import { Container, Divider, Text, Title } from '@mantine/core';
import { Comments } from './components/comment';

export default function ReviewAndApprovalFields() {
  return (
    <Container
      size="lg"
      bg="white"
      p="xl"
      classNames={{
        root: 'rounded-[var(--mantine-radius-xl)]',
      }}
    >
      <Title order={5} fw={600}>
        Review and Approval
      </Title>
      <Text fz="body_s" c="dimmed">
        Help us understand the scope and purpose of your research. This summary
        information helps reviewers assess your protocol and supports
        national-level research analytics.
      </Text>
      <Divider my="md" />
      <Comments />
    </Container>
  );
}
