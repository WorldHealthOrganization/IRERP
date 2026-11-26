import { IListReponse } from '@/interface/api.interface';
import theme from '@/theme';
import { IRCMember } from '@/validations/irc.validation';
import {
  resignationSchema,
  TResgination,
} from '@/validations/resignation.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import { myIrcsQueryOption } from '@hooks/useMyIrcs';
import useTranslation from '@hooks/useTranslation';
import { useUserQuery } from '@hooks/useUserQuery';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Flex,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconArrowRight, IconX } from '@tabler/icons-react';
import { clearObject } from '@utils/objectUtils';
import { useRolePermission } from '@utils/rolePermissions';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { handleSuccessfulModalOpen } from './HandleSuccessfullModal';

interface ResignModalSchema {
  title: string;
  subtitle?: string;
  modalId:
    | 'confirmResginationModal'
    | 'resignModal'
    | 'memberPageModal'
    | 'successfulModal';
  description?: string;
  continueBtnTile?: string;
  cancelBtnTitle?: string;
  info?: string;
}

// Resign modal component
const ResignModal = ({ form }: PropsWithForm<TResgination>) => {
  const navigate = useNavigate();
  const userData = useUserQuery();
  const { id } = useParams();
  const { t } = useTranslation();
  const { checkPermission } = useRolePermission({
    ircId: id,
  });

  // const ircDetails = useFetch<'get', IResponse<IRC>>(`/irc/${id}/`, 'get', {});
  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const name = ircData.data?.data.name;

  const [modalState, setModalState] = useState<ResignModalSchema>({
    modalId: 'resignModal',
    title: t('resignModal.title', {
      IRC: name,
    }),
    subtitle: t('resignModal.subtitle', {
      IRC: name,
    }),
    description: t('resignModal.description'),
    continueBtnTile: t('resignModal.continueBtn'),
    cancelBtnTitle: t('resignModal.cancelBtn'),
  });

  const ircMembers = useFetch<'get', IListReponse<IRCMember>>(
    `/irc/members`,
    'get',
    { enabled: !!id },
    `irc=${id}&limit=all&status=active`,
  );

  return (
    <Stack gap={rem(24)} px={rem(8)} py={rem(24)}>
      <Stack gap={rem(4)}>
        {/* Header section */}
        <Flex justify="space-between">
          <Title size="body_m" fw={500}>
            <Translation tkey={modalState.title} />
          </Title>

          <ActionIcon
            radius="xxl"
            variant="light"
            c="dimmed"
            size={24}
            top={rem(-4)}
            onClick={() => modals.close('resignModal')}
          >
            <IconX size={14} />
          </ActionIcon>
        </Flex>
        {/* subtile and description section */}
        <Stack>
          {modalState.subtitle && (
            <Text size="caption_l" c="dimmed">
              {modalState.subtitle}
            </Text>
          )}
          {modalState.description && (
            <Text size="caption_l" c="dimmed">
              {modalState.description}
            </Text>
          )}
        </Stack>
      </Stack>

      {/* form section */}
      {modalState?.modalId === 'confirmResginationModal' && (
        <>
          <Stack>
            <FormElements
              type="select"
              id="reason"
              placeholder="Workload"
              label="Reason for Resignation"
              data={[
                { value: 'workload', label: 'Workload' },
                { value: 'left_institution', label: 'Left institution' },
              ]}
              {...form.getInputProps('reason')}
            />

            <FormElements
              type="date-picker"
              placeholder="MM/DD/YYYY"
              id="resignation_date"
              mb={'xs'}
              minDate={dayjs().startOf('day').toDate()}
              label="Resignation Date"
              {...form.getInputProps('resignation_date')}
            />

            <FormElements
              id="request_reassignment_of_protocols"
              type="switch"
              label="Request reassignment of protocols currently assigned to you."
              {...form.getInputProps('request_reassignment_of_protocols')}
            />
          </Stack>
        </>
      )}

      {modalState.info && (
        <Text c={theme.colors?.orange?.[7]} size="caption_l">
          {modalState.info}
        </Text>
      )}

      {/* resign modal button start*/}
      {modalState?.modalId === 'resignModal' && (
        <Stack gap={rem(8)}>
          {/* check if admin or not */}
          <Button
            onClick={() => {
              const isAdmin = checkPermission(['admin', 'secretary_admin']);
              const currentUserId = userData?.data?.data?.id;

              if (!isAdmin) {
                setModalState({
                  modalId: 'confirmResginationModal',
                  title: t('resignConfirmationModal.title', { IRC: name }),
                  subtitle: t('resignConfirmationModal.subtitle'),
                  continueBtnTile: t('resignConfirmationModal.continueBtn'),
                  cancelBtnTitle: t('resignConfirmationModal.cancelBtn'),
                });
              } else {
                const otherAdminsExist = ircMembers?.data?.data?.results?.some(
                  (member) =>
                    member?.profile?.id !== currentUserId &&
                    (member?.role === 'admin' ||
                      member?.role === 'secretary_admin'),
                );

                if (!otherAdminsExist) {
                  setModalState({
                    modalId: 'memberPageModal',
                    title: t('resignMemberModal.title', {
                      IRC: name,
                    }),
                    description: t('resignMemberModal.description'),
                    cancelBtnTitle: t('resignMemberModal.btn'),
                  });
                } else {
                  setModalState({
                    modalId: 'confirmResginationModal',
                    title: t('resignConfirmationModal.title', {
                      IRC: name,
                    }),
                    subtitle: t('resignConfirmationModal.subtitle'),
                    continueBtnTile: t('resignConfirmationModal.continueBtn'),
                    cancelBtnTitle: t('resignConfirmationModal.cancelBtn'),
                  });
                }
              }
            }}
            rightSection={<IconArrowRight />}
            color={theme.colors?.red?.[7]}
            size="md"
            fs="caption_l"
            fw={400}
          >
            {modalState.continueBtnTile}
          </Button>

          <Button
            onClick={() => modals.close('resignModal')}
            variant="default"
            size="md"
            fs="caption_l"
            fw={400}
          >
            {modalState.cancelBtnTitle}
          </Button>
        </Stack>
      )}
      {/* resign modal button end */}

      {/* member page modal button start */}
      {modalState?.modalId === 'memberPageModal' && (
        <Button
          onClick={() => {
            modals.close('resignModal');
            navigate('/irc/update/irc-membership');
          }}
          size="md"
          fs="caption_l"
          fw={400}
          variant="black"
        >
          {modalState.cancelBtnTitle}
        </Button>
      )}

      {/* member page modal button end */}

      {/* Confirmation modal button start */}

      {modalState?.modalId === 'confirmResginationModal' && (
        <Stack gap={rem(8)}>
          {/* check if admin or not */}
          <Button
            type="submit"
            color={theme.colors?.red?.[7]}
            size="caption_l"
            fw={400}
          >
            {modalState.continueBtnTile}
          </Button>

          <Button
            onClick={() => modals.close('resignModal')}
            variant="default"
            size="md"
            fs="caption_l"
            fw={400}
          >
            {modalState.cancelBtnTitle}
          </Button>
        </Stack>
      )}

      {/* Confirmation modal button end */}

      {/* Success modal button start */}
      {modalState?.modalId === 'successfulModal' && (
        <Button
          onClick={() => {
            modals.close('resignModal');
            navigate('/auth/dashboard');
          }}
          size="md"
          fs="caption_l"
          fw={400}
          variant="light"
        >
          {modalState.cancelBtnTitle}
        </Button>
      )}
      {/* Success modal button end */}
    </Stack>
  );
};

const ResignForm = withForm<TResgination>({
  url: `/irc/members`,
  mode: 'controlled',
  initialValues: {
    reason: '',
    resignation_date: null,
    request_reassignment_of_protocols: false,
  },
  validationSchema: resignationSchema,
  submitButton: { custom: true },
  transformData(data) {
    const resignData = {
      ...data,

      resignation_date: dayjs(data.resignation_date).format('YYYY-MM-DD'),
    };
    return clearObject(resignData);
  },
  postSubmissionOptions: {
    onSuccess() {
      queryClient.refetchQueries({
        queryKey: myIrcsQueryOption().queryKey,
      });
      handleSuccessfulModalOpen();
      modals.close('resignModal');
    },
  },
})({ Component: ResignModal });

export default ResignForm;
