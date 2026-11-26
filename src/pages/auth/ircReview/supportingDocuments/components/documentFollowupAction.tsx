import { IRC } from '@/interface/irc.interface';
import { TField, TFollowUps } from '@/validations/followup.validation';
import { ActionIcon, Badge, Button, Group, rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconCircleCheck, IconNotes } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import FollowUpModal, { TFieldGroup } from '../../FollowUpModal';
import FollowUpsUpdateConfirmModal from '../../ircSummary/components/followup/components/FollowUpsUpdateConfirmModal';

export default function DocumentFollowupAction({
  canUpdateFollowUp: _d,
  data,
  ircDetails,
  currentValue,
  canMarkFollowUp,
  isSection = false,
  section,
  fieldName,
  fieldTitle,
  fieldGroup,
}: {
  data: TFollowUps;
  canUpdateFollowUp: boolean;
  canMarkFollowUp: boolean;
  ircDetails: IRC;
  currentValue: unknown;
  fieldName: string;
  isSection?: boolean;
  section?: string;
  fieldTitle: string;
  fieldGroup: TFieldGroup;
}) {
  const { id } = useParams();
  const { checkPermission, isSuperAdmin } = useRolePermission({ ircId: id });

  return (
    <>
      <Group>
        {isSuperAdmin &&
          data &&
          (data?.status === 'pending' ||
            (data?.status === 'fixed' && data?.submitted)) && (
            <ActionIcon
              variant="default"
              bg={'gray.1'}
              radius={'xxl'}
              size={'md'}
              onClick={() => {
                modals.open({
                  modalId: 'follow-up',
                  children: (
                    <FollowUpModal
                      fieldId={data?.id}
                      fieldName={fieldName}
                      fieldTitle={fieldTitle}
                      fieldGroup={fieldGroup}
                      canSuperAdminUpdateFollowUp={
                        isSuperAdmin ? data?.submitted : undefined
                      }
                    />
                  ),
                  centered: true,
                  withCloseButton: false,
                });
              }}
            >
              <IconNotes size={18} color="gray" />
            </ActionIcon>
          )}
        {Boolean(data) &&
          data?.status === 'fixed' &&
          data?.submitted === false &&
          checkPermission(['super_admin']) && (
            <>
              <Group gap={rem(8)}>
                <ActionIcon
                  fz={'caption_l'}
                  fw={500}
                  size="sm"
                  style={{
                    border: '1px solid gray.2',
                  }}
                  variant="light"
                  onClick={() => {
                    modals.open({
                      modalId: 'follow-up',
                      children: (
                        <FollowUpModal
                          {...(!data?.section && {
                            fieldName: data?.section,
                          })}
                          {...(!data?.section && {
                            value: data?.fields[0]?.value,
                          })}
                          {...(data?.section && {
                            value: data?.fields,
                          })}
                          fieldTitle={data?.fields[0]?.field_title as string}
                          fieldGroup={
                            data?.fields[0]?.form_group as TField['form_group']
                          }
                          isSection={data?.is_section}
                          section={data?.section}
                          fieldId={data?.id}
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
                <Button
                  fz={'caption_l'}
                  fw={500}
                  size="xs"
                  style={{
                    border: '1px solid gray.2',
                  }}
                  variant="default"
                  onClick={() => {
                    modals.open({
                      modalId: 'follow-ups-update-confirm-modal',
                      size: 'md',
                      children: (
                        <FollowUpsUpdateConfirmModal fieldId={data?.id} />
                      ),
                      centered: true,
                      padding: rem(24),
                      withCloseButton: false,
                    });
                  }}
                >
                  Confirm Update
                </Button>
              </Group>
            </>
          )}
        {data?.status === 'resolved' && ircDetails?.irc_status !== 'active' && (
          <Badge
            leftSection={<IconCircleCheck size={16} color="gray" />}
            fw={500}
            c="black"
            style={{
              border: '1px solid gray.2',
            }}
            px={rem(6)}
            py={rem(3)}
            fz={'caption_m'}
            variant="light"
            tt={'none'}
          >
            Update Confirmed
          </Badge>
        )}
        {canMarkFollowUp && (
          <Button
            variant="default"
            radius={'xl'}
            fs={'caption_l'}
            fw={500}
            onClick={() => {
              modals.open({
                modalId: 'follow-up',
                children: (
                  <FollowUpModal
                    fieldName={fieldName}
                    fieldTitle={fieldTitle}
                    fieldGroup={fieldGroup}
                    value={currentValue}
                    isSection={isSection}
                    section={section}
                  />
                ),
                centered: true,
                withCloseButton: false,
              });
            }}
          >
            Mark for Follow-Up
          </Button>
        )}
      </Group>
    </>
  );
}
