import { TFollowUps } from '@/validations/followup.validation';
import useIrc from '@hooks/useIrc';
import { ActionIcon, Badge, Button, Group, rem } from '@mantine/core';
import { modals } from '@mantine/modals';
import FollowUpModal from '@pages/auth/ircReview/FollowUpModal';
import useFollowUps from '@pages/auth/ircReview/hooks/useFollowUps';
import { IconCircleCheck, IconFlag, IconNotes } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { FC } from 'react';
import { Link, useParams } from 'react-router-dom';
import FollowUpsUpdateConfirmModal from './FollowUpsUpdateConfirmModal';

type FollowUpActionProps = {
  data: TFollowUps;
};

const FollowUpAction: FC<FollowUpActionProps> = ({ data }) => {
  const { id } = useParams();
  const { checkPermission, isSuperAdmin } = useRolePermission({ ircId: id });
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  const { fixedFollowUps } = useFollowUps({
    irc: id as ID,
    isSuperAdmin,
    isRenewal: ircDetails?.data?.data?.under_renewal,
    options: { enabled: !!ircDetails?.data },
  });

  const isAlreadyFixed = fixedFollowUps?.some((item) => item?.id === data?.id);

  const getFieldName = (item: TFollowUps) => {
    return item?.is_section ? item?.section : item?.fields?.[0]?.field_name;
  };

  return (
    <>
      {isAlreadyFixed && checkPermission(['admin', 'secretary_admin']) ? (
        <Group gap={rem(9)} w="fit-content" wrap="nowrap">
          <Badge
            variant="default"
            radius={'lg'}
            leftSection={<IconCircleCheck size={16} />}
            bg={'blue.1'}
            fz={'caption_m'}
            fw={500}
            c={'blue.10'}
            tt="none"
            size="lg"
          >
            Marked as Fixed
          </Badge>
          <ActionIcon
            size={rem(32)}
            radius={'lg'}
            variant="default"
            onClick={() =>
              modals.open({
                modalId: 'follow-up',
                children: (
                  <FollowUpModal
                    fieldName={
                      data?.is_section === true
                        ? (data?.section as string)
                        : (data?.fields[0]?.field_name as string)
                    }
                    fieldTitle={data?.fields[0]?.field_title as string}
                    fieldGroup={data?.fields[0]?.form_group}
                    fieldId={data?.id}
                    isSection={data?.is_section}
                    section={data?.section}
                    isForReFollowUp={false}
                  />
                ),
                centered: true,
                withCloseButton: false,
              })
            }
          >
            <IconNotes size={16} color="gray" />
          </ActionIcon>
        </Group>
      ) : isAlreadyFixed && checkPermission(['super_admin']) ? (
        <>
          <Group gap={rem(8)}>
            <Button
              leftSection={<IconFlag size={16} color="gray" />}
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
                      {...(!data?.section && { fieldName: data?.section })}
                      {...(!data?.section && {
                        value: data?.fields[0]?.value,
                      })}
                      {...(data?.section && { value: data?.fields })}
                      fieldTitle={data?.fields[0]?.field_title as string}
                      fieldGroup={data?.fields[0]?.form_group}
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
              Mark for Follow-Up
            </Button>
            <Button
              fz={'caption_l'}
              fw={500}
              size="sm"
              style={{
                border: '1px solid gray.2',
              }}
              variant="default"
              onClick={() => {
                modals.open({
                  modalId: 'follow-ups-update-confirm-modal',
                  size: 'md',
                  children: <FollowUpsUpdateConfirmModal fieldId={data?.id} />,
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
      ) : checkPermission(['super_admin']) && data?.status === 'resolved' ? (
        <Button
          leftSection={<IconCircleCheck size={16} color="gray" />}
          fz={'caption_l'}
          fw={500}
          size="sm"
          style={{
            border: '1px solid gray.2',
          }}
          variant="light"
        >
          Update Confirmed
        </Button>
      ) : (
        <Button
          // @ts-expect-error fix-later
          component={
            checkPermission(['admin', 'secretary_admin']) ? Link : 'button'
          }
          {...(checkPermission(['admin', 'secretary_admin']) && {
            to: `/irc/edit/${data.fields[0].form_group}?field=${getFieldName(data)}&followUpId=${data.id}`,
          })}
          variant="default"
          w="fit-content"
          fs={'caption_l'}
          fw={500}
          leftSection={
            checkPermission(['super_admin']) ? <IconNotes size={16} /> : ''
          }
          size="sm"
          {...(checkPermission(['super_admin']) && {
            onClick: () => {
              modals.open({
                modalId: 'follow-up',
                children: (
                  <FollowUpModal
                    fieldName={
                      data?.is_section
                        ? data?.section
                        : (data?.fields[0]?.field_name as string)
                    }
                    fieldTitle={data?.fields[0]?.field_title as string}
                    fieldGroup={data?.fields[0]?.form_group}
                    fieldId={data?.id}
                    section={data?.section}
                    isSection={data?.is_section}
                  />
                ),
                centered: true,
                withCloseButton: false,
              });
            },
          })}
        >
          {checkPermission(['super_admin']) ? 'Notes' : 'Go to Section'}
        </Button>
      )}
    </>
  );
};

export default FollowUpAction;
