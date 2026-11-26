import { selectProtocol } from '@/redux/slices/protocol.slice';
import ReduxFormField from '@components/Form/ReduxFormField';
import useTranslation from '@hooks/useTranslation';
import { rem } from '@mantine/core';
import protocolForm from '@pages/auth/protocols/contexts/protocolFormContext';
import { useSelector } from 'react-redux';

const { useProtocolFormContext } = protocolForm;

export default function SubmissionNoteField() {
  const { t } = useTranslation();
  const form = useProtocolFormContext();
  const {
    form: { routing },
  } = useSelector(selectProtocol);

  return (
    <ReduxFormField
      id="routing.submission_note"
      type="textarea"
      label={t(
        'protocols.steps.protocolRoutingSummary.inputs.submissionNote.label',
      )}
      reference="routing.submission_note"
      mt={rem(16)}
      maxRows={6}
      placeholder={t(
        'protocols.steps.protocolRoutingSummary.inputs.submissionNote.placeholder',
      )}
      reduxState={routing}
      {...form.getInputProps(`routing.submission_note`)}
    />
  );
}
