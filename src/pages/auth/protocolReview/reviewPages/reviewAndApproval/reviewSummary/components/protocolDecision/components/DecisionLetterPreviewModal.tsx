import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import { ActionIcon, Box, rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';

export default function DecisionLetterPreviewModal() {
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  return (
    <Box w="100%">
      <ActionIcon
        variant="subtle"
        bg="gray.1"
        c="gray"
        radius="lg"
        p={rem(4)}
        className="absolute top-4 right-4"
        onClick={() => modals.close('decision-letter-preview-modal')}
      >
        <IconX size={rem(16)} />
      </ActionIcon>
      <div
        dangerouslySetInnerHTML={{
          __html: protocolData.about.decision_letter,
        }}
      />
    </Box>
  );
}

export function handleOpenDecisionLetterPreviewModal() {
  modals.open({
    modalId: 'decision-letter-preview-modal',
    withCloseButton: false,
    size: rem(700),
    centered: true,
    children: <DecisionLetterPreviewModal />,
  });
}
