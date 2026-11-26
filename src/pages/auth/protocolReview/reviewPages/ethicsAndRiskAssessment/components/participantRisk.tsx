import { selectProtocolReview } from '@/redux/slices/protocol.slice';
import Translation from '@components/Translation';
import ReduxViewComponent from '@components/ViewComponents/ReduxViewComponent';
import ReduxViewGroupComponent from '@components/ViewComponents/ReduxViewGroupComponent';
import useTranslation from '@hooks/useTranslation';
import { Divider, Paper, Text } from '@mantine/core';
import { useSelector } from 'react-redux';

export default function ParticipantRisk() {
  const { t } = useTranslation();

  const { ethics } = useSelector(selectProtocolReview);
  return (
    <ReduxViewGroupComponent
      label={
        <Text fz="body_s" fw={500}>
          <Translation tkey="protocols.steps.ethicsAndRisk.consentAndRisk.title" />
        </Text>
      }
      reference="risk_and_benefits"
      reduxState={ethics}
    >
      <Divider />
      <Paper radius="md" bg="gray.0">
        <ReduxViewComponent
          reference="participant_risk_level__value"
          reduxState={ethics}
          type="text"
          label={t('protocolReview.tabs.ethics.participantLevel.label')}
        />
        {ethics?.risk_applies_to?.value.length > 0 && (
          <ReduxViewComponent
            reference="risk_applies_to__value"
            reduxState={ethics}
            bg={'gray.1'}
            type="multi-badge"
            label={t('protocolReview.tabs.ethics.riskApplies.label')}
          />
        )}
        <ReduxViewComponent
          reference="anticipated_benefits"
          reduxState={ethics}
          type="multi-badge"
          bg={'gray.1'}
          label={
            <Translation tkey="protocolReview.tabs.ethics.anticipatedBenefits.label" />
          }
        />
      </Paper>
    </ReduxViewGroupComponent>
  );
}
