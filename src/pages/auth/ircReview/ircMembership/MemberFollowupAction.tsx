import { TField, TFollowUps } from '@/validations/followup.validation';
import { IRCMember } from '@/validations/irc.validation';
import { ActionIcon, Flex, rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconCircleCheck, IconFlag, IconNotes } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { prettyJoin } from '@utils/stringUtils';
import { memo } from 'react';
import FollowUpModal from '../FollowUpModal';
import FollowUpsUpdateConfirmModal from '../ircSummary/components/followup/components/FollowUpsUpdateConfirmModal';

type MemberFollowupProps = {
  data: IRCMember;
  canMarkFollowUp: (field: string) => boolean;
  canUpdateFollowUp: (field: string) => boolean;
  followUpWithField: (fieldName: string) => TFollowUps | undefined;
};

const MemberFollowupAction = ({
  data,
  canMarkFollowUp,
  canUpdateFollowUp: _c,
  followUpWithField,
}: MemberFollowupProps) => {
  const { checkPermission, isSuperAdmin } = useRolePermission({
    ircId: data?.irc,
  });
  // const canUpdate = canUpdateFollowUp(data?.id as string);
  const canMark = canMarkFollowUp(data?.id as string);

  const profileValue = {
    appointment_letter: {
      file:
        Array.isArray(data?.appointment_letter) &&
        data?.appointment_letter.length > 0 &&
        data?.appointment_letter[0]?.file,
      title:
        Array.isArray(data?.appointment_letter) &&
        data?.appointment_letter.length > 0 &&
        data?.appointment_letter[0]?.title,
    },
    appointment_date_start: data?.appointment_date_start,
    appointment_date_end: data?.appointment_date_end,
    role: data?.role,
  };

  return (
    <>
      {isSuperAdmin &&
        followUpWithField(data?.id as string) &&
        (followUpWithField(data?.id as string)?.status === 'pending' ||
          (followUpWithField(data?.id as string)?.status === 'fixed' &&
            followUpWithField(data?.id as string)?.submitted)) && (
          <ActionIcon
            variant="default"
            bg={'gray.1'}
            radius="xl"
            size="sm"
            onClick={() => {
              modals.open({
                modalId: 'follow-up',
                children: (
                  <FollowUpModal
                    fieldId={followUpWithField((data?.id as string) ?? '')?.id}
                    fieldName={data?.id}
                    fieldTitle={
                      'Followed Up for ' +
                      prettyJoin(
                        data?.profile?.first_name,
                        data?.profile?.middle_name as string,
                        data?.profile?.last_name,
                      )
                    }
                    fieldGroup="irc-membership"
                  />
                ),
                centered: true,
                withCloseButton: false,
              });
            }}
          >
            <IconNotes size={16} color="gray" />
          </ActionIcon>
        )}

      {checkPermission(['super_admin']) &&
        followUpWithField(data?.id as string)?.status === 'resolved' && (
          <IconCircleCheck size={20} color="gray" />
        )}
      {Boolean(followUpWithField(data?.id as string)) &&
        followUpWithField(data?.id as string)?.status === 'fixed' &&
        followUpWithField(data?.id as string)?.submitted === false &&
        checkPermission(['super_admin']) && (
          <>
            <Flex gap={rem(0)}>
              <ActionIcon
                variant="transparent"
                onClick={() => {
                  modals.open({
                    modalId: 'follow-up',
                    children: (
                      <FollowUpModal
                        {...(!followUpWithField(data?.id as string)
                          ?.section && {
                          fieldName: followUpWithField(data?.id as string)
                            ?.section,
                        })}
                        {...(!followUpWithField(data?.id as string)
                          ?.section && {
                          value: followUpWithField(data?.id as string)
                            ?.fields[0]?.value,
                        })}
                        {...(followUpWithField(data?.id as string)?.section && {
                          value: followUpWithField(data?.id as string)?.fields,
                        })}
                        fieldTitle={
                          followUpWithField(data?.id as string)?.fields[0]
                            ?.field_title as string
                        }
                        fieldGroup={
                          followUpWithField(data?.id as string)?.fields[0]
                            ?.form_group as TField['form_group']
                        }
                        isSection={
                          followUpWithField(data?.id as string)?.is_section
                        }
                        section={followUpWithField(data?.id as string)?.section}
                        fieldId={followUpWithField(data?.id as string)?.id}
                        isForReFollowUp={true}
                      />
                    ),
                    centered: true,
                    withCloseButton: false,
                  });
                }}
              >
                <IconNotes size={16} color="gray" />
              </ActionIcon>
              <ActionIcon
                variant="transparent"
                onClick={() => {
                  modals.open({
                    modalId: 'follow-ups-update-confirm-modal',
                    size: 'md',
                    children: (
                      <FollowUpsUpdateConfirmModal
                        fieldId={followUpWithField(data?.id as string)?.id}
                      />
                    ),
                    centered: true,
                    padding: rem(24),
                    withCloseButton: false,
                  });
                }}
              >
                <IconCircleCheck size={16} color="gray" />
              </ActionIcon>
            </Flex>
          </>
        )}

      {canMark && (
        <ActionIcon
          variant="transparent"
          onClick={() => {
            modals.open({
              modalId: 'follow-up',
              children: (
                <FollowUpModal
                  fieldName={data?.id}
                  fieldTitle={
                    'Followed Up for ' +
                    prettyJoin(
                      data?.profile?.first_name,
                      data?.profile?.middle_name as string,
                      data?.profile?.last_name,
                    )
                  }
                  fieldGroup="irc-membership"
                  // value={data?.profile}
                  value={profileValue}
                />
              ),
              centered: true,
              withCloseButton: false,
            });
          }}
        >
          <IconFlag color="gray" size={16} />
        </ActionIcon>
      )}
    </>
  );
};

export default memo(MemberFollowupAction);
