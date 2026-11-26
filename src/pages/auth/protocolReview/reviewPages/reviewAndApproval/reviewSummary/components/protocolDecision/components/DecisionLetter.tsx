import { ProtocolReviewParams } from '@/interface/protocol.interface';
import useProtocolReview from '@/queries/protocolQuery';
import useTranslation from '@hooks/useTranslation';
import { Button, Group, rem, Stack, Text } from '@mantine/core';
import { IconUpload } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { handleOpenDecisionLetterModal } from './DecisionLetterModal';
import { handleOpenDecisionLetterUploadModal } from './DecisionLetterUploadModal';
import DecisionLetterView from './DecisionLetterView';
export default function DecisionLetter() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const [protocolData] = useProtocolReview({
    protocolId: id as ID,
  });

  return (
    <>
      {protocolData?.about?.decision_letter ||
      protocolData?.about?.decision_letter_file ? (
        <DecisionLetterView />
      ) : (
        <Stack gap={rem(8)}>
          <Stack gap={0}>
            <Text fz="body_s" fw={500}>
              {t(
                'protocolReview.tabs.review.tabs.reviewSummary.decision.submitButtonTitle',
              )}
            </Text>
            <Text fz="caption_l" fw={400} c="dimmed">
              {t(
                'protocolReview.tabs.review.tabs.reviewSummary.decision.submitButtonDesc',
              )}
            </Text>
          </Stack>
          {/* Draft it in the editor, or upload the letter in the required format */}
          <Group gap="xs">
            <Button
              w="fit-content"
              variant="light"
              size="sm"
              type="button"
              fw={500}
              fz="caption_l"
              onClick={() => handleOpenDecisionLetterModal()}
            >
              {t(
                'protocolReview.tabs.review.tabs.reviewSummary.decision.submitButtonLabel',
              )}
            </Button>
            <Button
              w="fit-content"
              variant="default"
              size="sm"
              type="button"
              fw={500}
              fz="caption_l"
              leftSection={<IconUpload size={14} />}
              onClick={() => handleOpenDecisionLetterUploadModal()}
              data-testid="decision-letter-upload-button"
            >
              Upload letter (PDF)
            </Button>
          </Group>
        </Stack>
      )}
    </>
  );
}
