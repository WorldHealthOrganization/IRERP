import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { Container, rem, Stack } from '@mantine/core';
import { useParams } from 'react-router-dom';
import ProtocolReviewTopbar from './components/ProtocolReviewTopbar';
import useProtocolReviewInitializer from './hooks/useProtocolReviewInitializer';
import ReviewPages from './reviewPages';

export default function ProtocolContent() {
  const { id, 'report-type': reportType } = useParams<ProtocolReviewParams>();
  useProtocolReviewInitializer({ id: id as ID });

  return (
    <Container size="xl" mx={0} px={0}>
      <Stack gap={rem(8)}>
        {!reportType && <ProtocolReviewTopbar />}
        <ReviewPages />
      </Stack>
    </Container>
  );
}
