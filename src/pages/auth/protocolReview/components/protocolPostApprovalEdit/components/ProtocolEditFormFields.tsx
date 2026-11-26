import { TProtocolEditForm } from '@/validations/protocol/postApproval.validation';
import { Paper, Title } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import ImplementationPlanFields from './ImplementationPlanFields';

export default function ProtocolEditFormFields({
  form,
}: {
  form: UseFormReturnType<TProtocolEditForm>;
}) {
  return (
    <Paper withBorder p="md" radius="md">
      <Title order={5} mb="md" c="dimmed" tt="uppercase" fz="xs" fw={700}>
        Implementation Plan
      </Title>
      <ImplementationPlanFields form={form} />
    </Paper>
  );
}
