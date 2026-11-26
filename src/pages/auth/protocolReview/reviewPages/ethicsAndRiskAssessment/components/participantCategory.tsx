import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import useTranslation from '@hooks/useTranslation';
import { Paper, Stack, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function ParticipantCategory() {
  const { t } = useTranslation();
  const { ethics } = useSelector(selectProtocolReview);
  return (
    <Stack>
      <Stack w="fit-content">
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocols.steps.ethicsAndRisk.humanStudyDetails.title" />
        </Text>
      </Stack>
      <Paper radius="md" bg="gray.0">
        <ReduxViewComponent
          reference="has_human_subjects"
          reduxState={ethics}
          type="boolean"
          label={t('protocolReview.tabs.ethics.humanSubject.label')}
        />
        {ethics?.participant_category__value && (
          <ReduxViewComponent
            reference="participant_category__value"
            reduxState={ethics}
            type="multi-badge"
            bg={'gray.1'}
            label={t('protocolReview.tabs.ethics.participantCategories.label')}
          />
        )}
        {ethics?.has_human_subjects?.value && (
          <>
            <Stack>
              <ReduxViewComponent
                reference="has_safeguard"
                reduxState={ethics}
                type="boolean"
                label={t('protocolReview.tabs.ethics.vulnerableGroups.label')}
              />
            </Stack>
          </>
        )}
        {ethics?.has_safeguard?.value && (
          <ReduxViewComponent
            reference="safeguard"
            reduxState={ethics}
            type="rich-text"
            label={t('protocolReview.tabs.ethics.safeguards.label')}
          />
        )}
      </Paper>
    </Stack>
  );
}
