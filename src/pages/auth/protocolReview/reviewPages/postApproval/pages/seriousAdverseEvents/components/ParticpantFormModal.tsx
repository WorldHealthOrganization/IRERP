import {
  participantsSchema,
  SAECause,
  SAEOutcome,
  Seriousness,
  TSAEParticipants,
} from '@/validations/protocol/postApproval.validation';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import queryClient from '@libs/queryClient';
import { Box, Button, Card, Flex, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { modals } from '@mantine/modals';
import { useParticipantMutation } from '../../../hooks/useParticipantMutation';
import ParticipantForm from './ParticipantForm';

interface ParticipantFormProps {
  id?: ID | null;
  reportId: ID;
}

export default function ParticipantFormModal({
  id = null,
  reportId,
}: ParticipantFormProps) {
  const mutation = useParticipantMutation();
  const form = useForm<TSAEParticipants>({
    initialValues: {
      identification: '',
      age: 18,
      sex: 'male',
      study_site: '',
      seriousness: Seriousness.DEATH,
      other_seriousness: null,
      cause_of_death: '',
      sae_cause: null,
      other_sae_cause: null,
      treatment_taken: null,
      outcome: SAEOutcome.RESOLVED,
      patient_status: null,
      actionable_report: reportId,
    },
    transformValues(values) {
      const transformedValues = { ...values };
      if (values.seriousness === Seriousness.OTHER)
        transformedValues.seriousness = null;
      if (values.sae_cause === SAECause.OTHER)
        transformedValues.sae_cause = null;
      return transformedValues;
    },
    validate: zodResolver(participantsSchema),
  });

  function onSubmit(values: TSAEParticipants) {
    mutation.mutate(values, {
      onSuccess() {
        form.reset();
        queryClient.invalidateQueries({
          queryKey: [
            '/protocols/sae-participants/',
            `actionable_report=${reportId}`,
          ],
        });
        modals.close('add-participant-modal');
      },
    });
  }
  return (
    <Box component="form" onSubmit={form.onSubmit(onSubmit)}>
      <Title order={6}>{id ? 'Update' : 'Add'} Participant</Title>
      <Card bg="gray.0" mb="sm">
        <ParticipantForm<TSAEParticipants> form={form} reportId={reportId} />
        <FormValues mode="controlled" formState={{}} form={form} />
      </Card>
      <Flex justify="end" gap="sm">
        <Button
          variant="outline"
          size="sm"
          onClick={() => modals.close('add-participant-modal')}
        >
          Cancel
        </Button>
        <Button size="sm" type="submit">
          Submit
        </Button>
      </Flex>
    </Box>
  );
}
