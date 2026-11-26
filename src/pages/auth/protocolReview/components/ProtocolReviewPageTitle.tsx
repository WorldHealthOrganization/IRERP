import { PROTOCOL_STAGES } from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import Translation from '@components/Translation';
import { Button, Divider, Flex, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconHistory } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { useFieldHistoryContext } from '../contexts/fieldHistory';
import useProtocolReviewUtils from '../hooks/useProtocolReviewUtils';

interface ProtocolReviewPageTitleProps {
  titleTranslationKey: string;
}

export default function ProtocolReviewPageTitle({
  titleTranslationKey,
}: ProtocolReviewPageTitleProps) {
  const { id } = useParams<ProtocolReviewParams>();
  const {
    stage,
    isAmendment,
    isSecretaryRole,
    isAssignedToLS,
    hasPreviousVersion,
  } = useProtocolReviewUtils({
    protocolId: id,
  });
  const { toggleHistory, showDiff } = useFieldHistoryContext();

  return (
    <Stack gap="xs">
      <Flex align="center" justify="space-between">
        <Text fz="body_m" fw={500}>
          <Translation tkey={titleTranslationKey} />
        </Text>
        {hasPreviousVersion &&
          isSecretaryRole &&
          isAssignedToLS &&
          (stage === PROTOCOL_STAGES.REVISED_RESUBMISSION ||
            (!!isAmendment &&
              [PROTOCOL_STAGES.INITIAL_SUBMISSION].includes(stage))) && (
            <Button
              onClick={toggleHistory}
              size="xs"
              leftSection={
                <ThemeIcon size="xs">
                  <IconHistory />
                </ThemeIcon>
              }
            >
              {showDiff ? 'Show updated values' : 'Show Changes'}
            </Button>
          )}
      </Flex>
      <Divider my="sm" />
    </Stack>
  );
}
