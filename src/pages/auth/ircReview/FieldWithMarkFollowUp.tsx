import { IRC } from '@/interface/irc.interface';
import { TField, TFollowUps } from '@/validations/followup.validation';
import useIrc from '@hooks/useIrc';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  HoverCard,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { useHover } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { IconCircleCheck, IconFlag, IconNotes } from '@tabler/icons-react';
import { getIrcStatus, IRCSTATUS } from '@utils/irc.utils';
import { useRolePermission } from '@utils/rolePermissions';
import spreadOnCondition from '@utils/spreadOnCondition';
import { PropsWithChildren } from 'react';
import { useParams } from 'react-router-dom';
import FollowUpModal from './FollowUpModal';
import useFollowUps from './hooks/useFollowUps';
import FollowUpsUpdateConfirmModal from './ircSummary/components/followup/components/FollowUpsUpdateConfirmModal';
import { getFollowUpFieldsColor } from './utils/followUp.utils';
import useFollowUpHook from './utils/useFollowUpHook';

interface MarkUpProps {
  fieldName?: string;
  fieldGroup:
    | 'institutional-profile'
    | 'irc-details'
    | 'research-profile'
    | 'irc-membership'
    | 'supporting-documents';
  fieldTitle: string;
  showTitle?: boolean;
  value?: unknown;
  isSection?: boolean;
  section?: string;
  component?: React.ComponentType;
}
const FieldWithMarkFollowUpWrapper = ({
  fieldName,
  fieldGroup,
  fieldTitle,
  value,
  isSection = false,
  section,
  children,
}: PropsWithChildren<Omit<MarkUpProps, 'component'>>) => {
  const theme = useMantineTheme();
  const { hovered, ref } = useHover();
  const { id } = useParams();
  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const irc = ircData?.data?.data;
  const { checkPermission, isSuperAdmin } = useRolePermission({ ircId: id });
  const { canMarkFollowUp, followUpWithField } = useFollowUpHook({
    ircId: id,
    isRenewal: irc?.under_renewal,
    options: { enabled: !!irc },
  });
  const followup = followUpWithField(fieldName);
  const colors = getFollowUpFieldsColor(followup, isSuperAdmin, {
    theme,
  });

  return (
    <>
      <Stack
        ref={ref}
        data-testid="follow-up-wrapper"
        p={rem(8)}
        gap={rem(4)}
        pos={'relative'}
        bg={colors.bg || (hovered ? 'gray.1' : 'transparent')}
        style={{
          borderRadius: theme.radius.lg,
          borderWidth: '1px',
          borderColor:
            colors?.border || (hovered ? theme.colors.gray[4] : 'transparent'),
          overflow: 'hidden',
        }}
      >
        <Box
          pos={'absolute'}
          top={rem(4)}
          right={rem(4)}
          data-testid="action-buttons-container"
        >
          {isSuperAdmin &&
            followUpWithField(fieldName) &&
            (followUpWithField(fieldName)?.status === 'pending' ||
              (followUpWithField(fieldName)?.status === 'fixed' &&
                followUpWithField(fieldName)?.submitted)) && (
              <ActionIcon
                variant="default"
                bg={'gray.1'}
                radius={'xl'}
                data-testid="edit-follow-up-button"
                size={'sm'}
                onClick={() => {
                  modals.open({
                    modalId: 'follow-up',
                    children: (
                      <FollowUpModal
                        fieldId={followUpWithField(fieldName)?.id}
                        fieldName={fieldName}
                        fieldTitle={fieldTitle}
                        fieldGroup={fieldGroup}
                        value={value}
                        isSection={isSection}
                        section={section}
                        canSuperAdminUpdateFollowUp={
                          isSuperAdmin
                            ? followUpWithField(fieldName)?.submitted
                            : undefined
                        }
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

          {Boolean(followUpWithField(fieldName)) &&
            followUpWithField(fieldName)?.status === 'resolved' &&
            checkPermission(['super_admin']) && (
              <Badge
                leftSection={<IconCircleCheck size={16} color="gray" />}
                fw={500}
                data-testid="resolved-badge"
                c="black"
                style={{
                  border: '1px solid gray.2',
                  zIndex: 99,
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

          {Boolean(followUpWithField(fieldName)) &&
            followUpWithField(fieldName)?.status === 'fixed' &&
            followUpWithField(fieldName)?.submitted === false &&
            checkPermission(['super_admin']) && (
              <>
                <Group gap={rem(8)} data-testid="fixed-followup-actions">
                  <ActionIcon
                    fz={'caption_l'}
                    data-testid="edit-fixed-followup-button"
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
                            {...(!followup?.section && {
                              fieldName: followup?.section,
                            })}
                            {...(!followup?.section && {
                              value: followup?.fields[0]?.value,
                            })}
                            {...(followup?.section && {
                              value: followup?.fields,
                            })}
                            fieldTitle={
                              followup?.fields[0]?.field_title as string
                            }
                            fieldGroup={
                              followup?.fields[0]
                                ?.form_group as TField['form_group']
                            }
                            isSection={followup?.is_section}
                            section={followup?.section}
                            fieldId={followup?.id}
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
                    data-testid="confirm-update-button"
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
                          <FollowUpsUpdateConfirmModal fieldId={followup?.id} />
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

          {canMarkFollowUp(fieldName as string) && (
            <HoverCard
              disabled={Boolean(followUpWithField(fieldName as string))}
              width={320}
              radius={'lg'}
              shadow="md"
              withArrow
              openDelay={200}
              closeDelay={400}
              data-testid="mark-followup-hovercard"
            >
              <HoverCard.Target>
                <Button
                  bg={'white'}
                  c="black"
                  fs={'caption_l'}
                  size="xs"
                  fw={500}
                  leftSection={<IconFlag size={16} />}
                  onClick={() => {
                    modals.open({
                      modalId: 'follow-up',
                      children: (
                        <FollowUpModal
                          fieldName={fieldName}
                          fieldTitle={fieldTitle}
                          fieldGroup={fieldGroup}
                          value={value}
                          isSection={isSection}
                          section={section}
                        />
                      ),
                      centered: true,
                      withCloseButton: false,
                    });
                  }}
                  style={{
                    opacity: hovered ? 1 : 0,
                    visibility: hovered ? 'visible' : 'hidden',
                    transition:
                      'opacity 200ms ease-in-out, visibility 200ms ease-in-out',
                  }}
                  data-testid="mark-followup-button"
                >
                  Mark for Follow-Up
                </Button>
              </HoverCard.Target>
              <HoverCard.Dropdown data-testid="followup-tooltip">
                <Stack gap={0}>
                  <Text fw={600} size="sm">
                    Flag this item for follow-up.
                  </Text>
                  <Text c="dimmed" size="xs" style={{ lineHeight: '20px' }}>
                    It will appear in the Summary tab, where you can review and
                    finalize flagged items before notifying the IRC Admin.
                  </Text>
                </Stack>
              </HoverCard.Dropdown>
            </HoverCard>
          )}
        </Box>
        {children}
      </Stack>
    </>
  );
};

export default function FieldWithMarkFollowUp({
  fieldTitle,
  value,
  showTitle = true,
  component: Component,
  ircDetails,
  ...rest
}: MarkUpProps & { ircDetails?: IRC }) {
  const { id } = useParams();
  const { isSuperAdmin } = useRolePermission({ ircId: id });
  const { fixedFollowUps } = useFollowUps({
    irc: id as ID,
    isSuperAdmin,
    all: true,
    isRenewal: false,
  });

  const hasFixedFollowUp: (field: TFollowUps) => boolean = (
    field: TFollowUps,
  ) =>
    (field?.is_section && field?.section === rest?.section) ||
    (field?.fields?.[0].field_name === rest?.fieldName &&
      !!field?.fields?.[0]?.updated_value?.[rest?.fieldName as string]);

  const updatedFollowUpValue = fixedFollowUps?.find((followUp) =>
    hasFixedFollowUp(followUp),
  )?.fields[0]?.updated_value?.[rest?.fieldName as string];

  if (updatedFollowUpValue && !isSuperAdmin) {
    value = updatedFollowUpValue;
  }

  const status = getIrcStatus(ircDetails);
  const Wrapper =
    status?.includes(IRCSTATUS.PENDING_APPROVAL) || ircDetails?.under_renewal
      ? FieldWithMarkFollowUpWrapper
      : Box;

  return (
    <Wrapper
      {...(spreadOnCondition(
        !!status?.includes(IRCSTATUS.PENDING_APPROVAL) ||
          !!ircDetails?.under_renewal,
        {
          ...rest,
          fieldTitle,
          value,
        },
      ) as unknown as Omit<MarkUpProps, 'component'>)}
      p={rem(8)}
      data-testid="field-container"
    >
      <>
        <Group justify={showTitle ? 'space-between' : 'flex-end'}>
          {showTitle && (
            <Text
              size="caption_l"
              fw={500}
              style={{
                textWrap: 'wrap',
              }}
              data-testid="field-title"
            >
              {fieldTitle}
            </Text>
          )}
        </Group>
        {Component ? (
          <Component />
        ) : (
          <Text
            c="gray"
            size="body_s"
            fw={400}
            style={{
              textWrap: 'wrap',
              wordBreak: 'break-word',
            }}
            data-testid="field-value"
          >
            {value as unknown as string}
          </Text>
        )}
      </>
    </Wrapper>
  );
}
