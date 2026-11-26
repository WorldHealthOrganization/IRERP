import { IResponse, IResponseError } from '@/interface/api.interface';
import { TField, TFollowUps } from '@/validations/followup.validation';
import FormElements from '@components/Form/Elements';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Button,
  Flex,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconClipboardText, IconNotes, IconX } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import toastError from '@utils/toastError';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useFollowUpHook from './utils/useFollowUpHook';

export type TFieldGroup =
  | 'institutional-profile'
  | 'irc-details'
  | 'research-profile'
  | 'irc-membership'
  | 'supporting-documents';
interface FollowUpModalProps {
  fieldId?: number | null;
  fieldName?: string | number;
  fieldGroup: TFieldGroup;
  fieldTitle: string;
  value?: unknown;
  isSection?: boolean;
  section?: string;
  isForReFollowUp?: boolean;
  canSuperAdminUpdateFollowUp?: boolean;
}
const FollowUpModal = ({
  fieldId,
  fieldTitle,
  fieldName,
  fieldGroup,
  value,
  isSection,
  section,
  isForReFollowUp,
  canSuperAdminUpdateFollowUp,
}: FollowUpModalProps) => {
  const [isSubmitting, setSubmitting] = useState(false);
  const { t } = useTranslation();

  const theme = useMantineTheme();
  const { id } = useParams();
  const { checkPermission, isSuperAdmin } = useRolePermission({ ircId: id });
  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const irc = ircData?.data?.data;
  const { followUpWithField } = useFollowUpHook({
    ircId: id,
    isRenewal: irc?.under_renewal,
    options: { enabled: !!irc },
  });
  const { settings } = usePlatformSettings();
  const [content, setContent] = useState<string>('');

  const followedUpData = useFetch<'get', IResponse<TFollowUps>>(
    `/irc/followups/${fieldId}/`,
    'get',
    {
      enabled: !!fieldId,
    },
    `irc=${id}`,
  );

  const postMarkedFollowup = useFetch<'post', IResponse<TFollowUps>>(
    `/irc/followups/?irc=${id}`,
    'post',
    {
      onSuccess: () => {
        modals.close('follow-up');
        queryClient.refetchQueries({
          queryKey: ['/followups/'],
        });
      },
    },
  );

  const updateMarkedFollowup = useFetch<'patch', IResponse<TFollowUps>>(
    `/irc/followups/${fieldId}/?irc=${id}`,
    'patch',
    {
      onSuccess: () => {
        modals.close('follow-up');
        queryClient.refetchQueries({
          queryKey: ['/followups/'],
        });
      },
    },
  );

  useEffect(() => {
    setContent(
      isForReFollowUp
        ? ''
        : checkPermission(['admin', 'secretary_admin'])
          ? (followedUpData?.data?.data?.irc_feedback ?? '')
          : (followedUpData?.data?.data?.content ?? ''),
    );
  }, [followedUpData?.data?.data, fieldId]);

  async function handleFollowUpSubmission() {
    try {
      setSubmitting(true);
      const removableFields: string[] = [
        'id',
        'irc',
        'section',
        'deleted',
        'deleted_at',
        'institution',
        'type',
        'is_currently_active',
        'is_same_contact_person',
      ];

      const fields =
        isForReFollowUp && Array.isArray(value)
          ? value.map((item: TField) => ({
              field_name: item.field_name,
              form_group: item.form_group,
              field_title: item.field_title,
              value: {
                [item.field_name as string]: item.updated_value ?? item.value,
              },
            }))
          : value &&
            typeof value === 'object' &&
            Object.entries(value)
              .filter(([key]) => !removableFields.includes(key))
              .map(([key, val]) => ({
                field_name: key,
                form_group: fieldGroup,
                field_title: fieldTitle,
                value: { [key]: val },
              }));

      let data;
      if (
        (typeof value === 'object' || Array.isArray(value)) &&
        value !== null &&
        (isSection === true || fieldName === 'juridiction_scope')
      ) {
        data = {
          irc: id,
          section: section || null,
          is_section: isSection,
          status: checkPermission(['admin', 'secretary_admin'])
            ? 'fixed'
            : 'pending',
          ...(!fieldId && {
            fields: fields,
          }),
          ...(checkPermission(['admin', 'secretary_admin'])
            ? { irc_feedback: content }
            : { content: content }),
        };
      } else {
        data = {
          irc: id,
          section: section ? section : null,
          is_section: isSection,
          status: checkPermission(['admin', 'secretary_admin'])
            ? 'fixed'
            : 'pending',
          ...(!fieldId && {
            fields: [
              {
                field_name: fieldName,
                form_group: fieldGroup,
                field_title: fieldTitle,
                value: {
                  [fieldName as string]: value,
                },
              },
            ],
          }),
          ...(checkPermission(['admin', 'secretary_admin'])
            ? { irc_feedback: content }
            : { content: content }),
        };
      }

      if (fieldId)
        updateMarkedFollowup.mutate({
          ...data,
          type: irc?.under_renewal ? 'renewal' : 'registration',
        });
      else
        postMarkedFollowup.mutate({
          ...data,
          type: irc?.under_renewal ? 'renewal' : 'registration',
        });
    } catch (error) {
      toastError((error as AxiosError).response?.data as IResponseError);
    }
  }

  const followUpDelete = useFetch<'delete', unknown>(
    `/irc/followups`,
    'delete',
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          queryKey: ['/followups/'],
        });

        modals.close('follow-up');
      },
    },
  );

  const unMarkAsFixed = useFetch<'post', unknown>(
    `/irc/followups/${fieldId}/unmark-fixed`,
    'post',
    {
      async onSuccess() {
        await queryClient.refetchQueries({
          queryKey: ['/followups/'],
        });
        // await queryClient.invalidateQueries(
        //   followUpsQueryOption({
        //     irc: irc?.id as ID,
        //     isSuperAdmin,
        //     all: false,
        //     options: { enabled: !!irc },
        //     isRenewal: irc?.under_renewal,
        //   }),
        // );
        modals.close('follow-up');
      },
    },
  );

  return (
    <>
      <Stack gap={'xs'}>
        <Group justify="space-between">
          <Text size="body_l" fw={500}>
            {checkPermission(['admin', 'secretary_admin'])
              ? 'Mark as fixed'
              : 'Mark for follow-up'}
          </Text>
          <ActionIcon
            variant="default"
            bg={'gray.1'}
            size={'sm'}
            onClick={() => modals.close('follow-up')}
          >
            <IconX size={16} color="gray" />
          </ActionIcon>
        </Group>
        <Text size="body_s" c="dimmed">
          {checkPermission(['admin', 'secretary_admin']) ? (
            'Provide any relevant details or instructions for the Super Admin.'
          ) : (
            <Translation
              tkey="followUpModal.description"
              options={{
                IRC: settings?.erc_name,
              }}
            />
          )}
          {!fieldId
            ? ' Item will be added to the follow-up list on the Summary tab.'
            : ''}
        </Text>
        <Paper bg="gray.1" radius={theme.radius.md} p={rem(16)} mb={rem(16)}>
          <Group gap={'xs'} mb={rem(16)} align="center">
            <IconNotes size={16} color="#AE590A" />
            <Text size="caption_l" fw={500} c={'orange.10'}>
              {fieldTitle}
            </Text>
          </Group>
          <Group gap="xs">
            <Text size="caption_l" fw={500}>
              Additional notes
            </Text>
            <Text c="dimmed" size="caption_l">
              (optional)
            </Text>
          </Group>
          <FormElements<'textarea'>
            id="content"
            type="textarea"
            rows={3}
            value={content}
            placeholder={
              checkPermission(['admin', 'secretary_admin'])
                ? 'Write your notes for Admin'
                : settings?.erc_name
                  ? t('followUpModal.placeHolderNotes', {
                      IRC: settings?.erc_name,
                    })
                  : t('followUpModal.placeHolderNotes', { IRC: 'IRC' })
            }
            onChange={(e) => setContent(e.target.value)}
            {...(isSuperAdmin &&
              typeof canSuperAdminUpdateFollowUp === 'boolean' && {
                disabled: canSuperAdminUpdateFollowUp,
              })}
          />
        </Paper>
        {(typeof canSuperAdminUpdateFollowUp === 'boolean'
          ? !canSuperAdminUpdateFollowUp
          : true) && (
          <Flex
            justify={
              !isForReFollowUp &&
              Boolean(followUpWithField(fieldName as string))
                ? 'space-between'
                : 'flex-end'
            }
            align="center"
          >
            {!isForReFollowUp &&
              Boolean(followUpWithField(fieldName as string)) && (
                <Button
                  variant="light"
                  bg="transparent"
                  p={0}
                  c="yellow.8"
                  fw={500}
                  size="caption_l"
                  component="button"
                  onClick={() => {
                    if (fieldId) {
                      if (checkPermission(['admin', 'secretary_admin'])) {
                        unMarkAsFixed.mutate({});
                        return;
                      }
                      followUpDelete.mutate({ id: fieldId });
                    }
                  }}
                  disabled={unMarkAsFixed.isPending || followUpDelete.isPending}
                >
                  Unmark
                </Button>
              )}
            <Group gap="xs">
              <Button
                variant="default"
                size="sm"
                fs={'caption_l'}
                fw={500}
                onClick={() => modals.close('follow-up')}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                fs={'caption_l'}
                fw={500}
                leftSection={<IconClipboardText size={16} fontWeight={400} />}
                disabled={isSubmitting}
                loading={isSubmitting}
                onClick={() => {
                  handleFollowUpSubmission();
                }}
              >
                {fieldId ? 'Update' : 'Mark for Follow-Up'}
              </Button>
            </Group>
          </Flex>
        )}
      </Stack>
    </>
  );
};

export default FollowUpModal;
