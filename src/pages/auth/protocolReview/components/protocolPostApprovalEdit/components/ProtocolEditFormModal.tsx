import { IResponse } from '@/interface/api.interface';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { protocolReViewQueryOptions } from '@/queries/protocolQuery';
import { TProtocolEditForm } from '@/validations/protocol/postApproval.validation';
import Translation from '@components/Translation';
import { FormValues } from '@hocs/withForm/devTools/FormValues';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Alert,
  Button,
  Divider,
  Group,
  ScrollArea,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { closeModal, openModal } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { IconX } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import useProtocolPostApprovalEditForm from '../hooks/useProtocolPostApprovalEditForm';
import ProtocolEditFormFields from './ProtocolEditFormFields';

export default function ProtocolEditFormModal() {
  const { t } = useTranslation();
  const { id } = useParams<ProtocolReviewParams>();
  const { protocol: protocolData } = useProtocolReviewUtils({
    protocolId: id,
  });

  const { form } = useProtocolPostApprovalEditForm();

  const updateProtocolMutation = useFetch<'post', IResponse<TProtocolEditForm>>(
    `/protocols/implementation-plan/${protocolData?.implementation_plan?.id}/completion-update/`,
    'post',
  );

  const handleSubmit = (values: TProtocolEditForm) => {
    updateProtocolMutation.mutate(values, {
      onSuccess: () => {
        queryClient.refetchQueries(protocolReViewQueryOptions(id as ID));
        notifications.show({
          color: 'green',
          title: 'Success',
          message: 'Protocol updated successfully',
        });
        closeModal('protocol-edit-form-modal');
      },
      onError: (err) => {
        const error = err.error?.detail;
        if (error && typeof error === 'string') {
          notifications.show({
            color: 'red',
            title: 'Error',
            message: error,
          });
        }
      },
    });
  };

  return (
    <form onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="lg">
        <Stack gap="xs">
          <Group justify="space-between" align="center">
            <Title order={5} fw={600}>
              Protocol Post Approval Edit
            </Title>
            <ActionIcon
              variant="subtle"
              color="gray"
              onClick={() => closeModal('protocol-edit-form-modal')}
            >
              <IconX size={20} />
            </ActionIcon>
          </Group>

          <Alert color="blue" variant="light" title="Note">
            <Stack gap={0}>
              <Text fw={500} size="sm">
                {t('protocolReview.topbar.protocolTitle')} {': '}
                <strong>{protocolData?.summary?.protocol_num ?? ' - '}</strong>
              </Text>
              <Text size="sm">
                This protocol has already been approved. Any changes made here
                will be tracked in the activity timeline and audited in
                accordance with compliance requirements.
              </Text>
            </Stack>
          </Alert>
        </Stack>

        <Divider />

        <ScrollArea.Autosize mah="45vh" offsetScrollbars>
          <ProtocolEditFormFields form={form} />
        </ScrollArea.Autosize>

        <Divider />

        <Group justify="flex-end" gap="sm">
          <Button
            variant="default"
            onClick={() => closeModal('protocol-edit-form-modal')}
          >
            <Translation tkey="common.buttons.cancel" />
          </Button>
          <Button type="submit">
            <Translation tkey="common.buttons.submit" />
          </Button>
        </Group>

        <FormValues form={form} formState={{}} mode="controlled" />
      </Stack>
    </form>
  );
}

export function openProtocolEditFormModal() {
  openModal({
    modalId: 'protocol-edit-form-modal',
    centered: true,
    withCloseButton: false,
    size: 'xl',
    children: <ProtocolEditFormModal />,
  });
}
