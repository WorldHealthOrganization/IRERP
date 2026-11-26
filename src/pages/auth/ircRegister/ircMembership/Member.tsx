import { IResponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { RootState } from '@/redux/store';
import { IRCMember } from '@/validations/irc.validation';
import DownloadCV from '@components/DownloadCV';
import ProfileAvatar from '@components/profile/viewProfile';
import { redinessScoreQueryOption } from '@configs/queries/redinessScoreQueryOption';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Flex,
  Group,
  HoverCard,
  HoverCardDropdown,
  HoverCardTarget,
  List,
  rem,
  Stack,
  Text,
  ThemeIcon,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconAlertTriangleFilled,
  IconCalendar,
  IconChevronDown,
  IconChevronUp,
  IconCircleCheck,
  IconFileText,
  IconGenderFemale,
  IconGenderMale,
  IconLock,
  IconNotes,
  IconSettingsFilled,
  IconX,
} from '@tabler/icons-react';
import { UseQueryResult } from '@tanstack/react-query';
import { getNormalizedIRCRole } from '@utils/irc.utils';
import spreadOnCondition from '@utils/spreadOnCondition';
import { prettyJoin } from '@utils/stringUtils';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import FormGeneratorWithIrcEditWrapper from '../components/FormGeneratorWithIrcEditWrapper';
import MemberValidationHoverCard from './components/MemberValidationHoverCard';
import MembershipModal from './membershipModal';

const GENDER_ICON: Record<string, JSX.Element> = {
  male: <IconGenderMale size={16} stroke={2} />,
  female: <IconGenderFemale size={16} stroke={2} />,
};

const GENDER_COLOR: Record<string, string> = {
  male: 'indigo',
  female: 'violet',
};

export default function Member({
  irc,
  member,
  refetchValidation,
  refetchMembers,
}: {
  member: IRCMember;
  refetchValidation: UseQueryResult['refetch'];
  refetchMembers: UseQueryResult['refetch'];
  irc?: IRC;
}) {
  const { type } = useParams();
  const isFollowUpMode = type === 'edit' || type === 'renew';
  const [isMoreDetailOpened, setIsMoreDetailOpened] = useState<boolean>(true);
  const theme = useMantineTheme();
  const userData = useUserQuery();

  const followUp = useSelector((state: RootState) =>
    state.followup.pendingFields?.find(
      (f) => String(f?.field_name) === String(member.id),
    ),
  );

  const deleteFollowUp = useFetch<'delete', IResponse<Record<string, unknown>>>(
    `/irc/followups`,
    'delete',
    {
      onSuccess() {
        queryClient.refetchQueries({ queryKey: ['/followups/'] });
      },
    },
  );

  const deleteMember = useFetch<'delete', IResponse<Record<string, unknown>>>(
    `/irc/members/`,
    'delete',
    {
      onSuccess() {
        if (isFollowUpMode && followUp?.id) {
          deleteFollowUp.mutate({
            id: followUp?.follow_up,
          });
        }
        queryClient.refetchQueries(redinessScoreQueryOption(irc?.id as ID));
        refetchMembers?.();
        refetchValidation?.();
      },
    },
  );

  const acquired_certs = member?.cv_completeness?.acquired_certs;
  const missing_certs = member?.cv_completeness?.missing_certs;
  const cvCompletenessErrors = member?.cv_completeness?.errors.concat(
    member?.cv_completeness?.missing_certs,
  );

  return (
    <FormGeneratorWithIrcEditWrapper
      sectionName={String(member?.id)}
      isSection
      isPseudoSection
    >
      <Stack
        p="md"
        bg={
          !member?.cv_completeness?.is_complete ||
          !member?.appointment_letter ||
          !member?.appointment_date_start ||
          !member?.validation?.is_valid
            ? 'red.0'
            : 'transparent'
        }
        style={{
          borderRadius: 'var(--mantine-radius-xl)',

          border:
            !member?.cv_completeness?.is_complete ||
            !member?.appointment_letter ||
            !member?.appointment_date_start ||
            !member?.validation?.is_valid
              ? '1px solid var(--mantine-color-red-4)'
              : '1px solid var(--mantine-color-gray-3)',

          // ...(spreadOnCondition(type === 'edit', {
          //   pointerEvents: isDisabledByFollowUp ? 'none' : 'auto',
          // }) as object),
        }}
      >
        <Flex justify="space-between" align="center">
          <ProfileAvatar
            src={member?.profile?.image}
            alt={prettyJoin(
              member?.profile?.first_name,
              member?.profile?.middle_name as string,
              member?.profile?.last_name,
            )}
            name={prettyJoin(
              member?.profile?.first_name,
              member?.profile?.middle_name as string,
              member?.profile?.last_name,
            )}
            userId={member?.profile?.id as ID}
            additionalNameElement={
              <>
                {member.profile?.id === userData?.data?.data?.id && (
                  <Text c="dimmed">(You)</Text>
                )}
                <Button
                  fz="caption_l"
                  leftSection={GENDER_ICON?.[member?.profile?.gender] || ''}
                  size="compact-xs"
                  variant="light"
                  color={GENDER_COLOR?.[member?.profile?.gender] || 'gray'}
                  classNames={() => ({
                    root: '!rounded-[var(--mantine-radius-xs)] px-1 py-1',
                    section: 'data-[position=left]:me-0',
                  })}
                >
                  {member.profile.gender === 'male'
                    ? 'M'
                    : member.profile.gender === 'female'
                      ? 'F'
                      : 'Others'}
                </Button>
              </>
            }
            avatarProps={{
              color: 'initials',
            }}
            nameContainerProps={{
              gap: 'sm',
            }}
            disabled
          />
          <Group>
            {/* Download CV Button */}
            <HoverCard withArrow shadow="md" radius="md">
              <HoverCard.Target>
                <Box>
                  <DownloadCV
                    {...(member?.profile?.id !== null &&
                      member?.profile?.id !== undefined &&
                      member?.profile?.id && {
                        userId: member?.profile?.id as ID,
                      })}
                  >
                    {(props) => (
                      <Button
                        fz="caption_l"
                        variant={
                          member?.cv_completeness?.is_complete
                            ? 'outline'
                            : 'light'
                        }
                        {...spreadOnCondition(
                          !member?.cv_completeness?.is_complete,
                          {
                            color: 'red.6',
                          },
                        )}
                        size="compact"
                        fw={500}
                        leftSection={
                          <ThemeIcon
                            c={
                              member?.cv_completeness?.is_complete
                                ? 'blue.9'
                                : 'red.6'
                            }
                            variant="subtle"
                          >
                            <IconNotes size={16} />
                          </ThemeIcon>
                        }
                        style={() => ({
                          border: member?.cv_completeness?.is_complete
                            ? '1px solid var(--mantine-color-gray-3)'
                            : '1px solid var(--mantine-color-red-6)',
                        })}
                        {...props}
                      >
                        {member?.cv_completeness?.is_complete
                          ? 'CV'
                          : 'Incomplete CV'}
                      </Button>
                    )}
                  </DownloadCV>
                </Box>
              </HoverCard.Target>
              {!member?.cv_completeness?.is_complete && (
                <HoverCardDropdown
                  bg="red.0"
                  style={{
                    border: '1px solid var(--mantine-color-red-4)',
                    boxShadow: 'var(--mantine-shadow-md)',
                  }}
                >
                  <List>
                    {cvCompletenessErrors?.map((e, i) => (
                      <List.Item key={i} c="red" fz="caption_m">
                        {e}
                      </List.Item>
                    ))}
                  </List>
                </HoverCardDropdown>
              )}
            </HoverCard>
            <MemberValidationHoverCard member={member} />
            {/* {!isDisabledByFollowUp && ( */}
            <ActionIcon
              radius="md"
              variant="light"
              c="dimmed"
              onClick={() => {
                if (
                  String(userData?.data?.data?.id) !==
                  String(member.profile?.id)
                ) {
                  deleteMember.mutate({ id: member.id });
                }
              }}
            >
              {member.profile?.id === userData?.data?.data?.id ? (
                <IconLock size={16} />
              ) : (
                <IconX size={16} />
              )}
            </ActionIcon>
            {/* )} */}
          </Group>
        </Flex>
        <Flex justify="space-between" align="center">
          <Group>
            <Button
              fz="caption_l"
              variant="transparent"
              size="compact-sm"
              c="blue.6"
              fw={500}
              rightSection={
                isMoreDetailOpened ? (
                  <IconChevronUp size={16} />
                ) : (
                  <IconChevronDown size={16} />
                )
              }
              onClick={() => setIsMoreDetailOpened((prev) => !prev)}
            >
              {isMoreDetailOpened ? 'Collapse details' : 'Show more details'}
            </Button>
          </Group>
          <Group
            gap={rem(2)}
            bg="white"
            wrap="nowrap"
            onClick={() =>
              modals.open({
                modalId: 'membershipModal',
                centered: true,
                size: 'xl',
                withCloseButton: false,
                children: (
                  <MembershipModal
                    member={member}
                    refetchValidation={refetchValidation}
                    refetchMembers={refetchMembers}
                    isMe={member.profile?.id === userData?.data?.data?.id}
                  />
                ),
              })
            }
            p={rem(2)}
            style={{
              borderRadius: theme.radius.xxl,
              border: '1px solid transparent',
              borderColor: theme.colors.gray[1],
            }}
          >
            <Button
              size="compact-md"
              fz="caption_l"
              variant="subtle"
              bg="transparent"
              fw={500}
              leftSection={<IconSettingsFilled size={16} color="gray" />}
            >
              {getNormalizedIRCRole(member.role)}
            </Button>
            <Text>
              {!member?.appointment_date_start ||
              !member?.appointment_date_end ? (
                <Button
                  fz="caption_l"
                  size="compact-sm"
                  variant="subtle"
                  bg="red.1"
                  c="red.10"
                  radius={theme.radius.xxl}
                  fw={500}
                  leftSection={<IconCalendar size="18" />}
                >
                  Missing Tenure Dates
                </Button>
              ) : (
                <Button
                  fz="caption_l"
                  size="compact-sm"
                  variant="subtle"
                  bg="gray.1"
                  c="gray.10"
                  radius={theme.radius.xxl}
                  fw={500}
                  leftSection={<IconCalendar size="18" />}
                >
                  {dayjs(member?.appointment_date_start).format('YYYY/MM/DD')} -{' '}
                  {dayjs(member?.appointment_date_end).format('YYYY/MM/DD')}
                </Button>
              )}
            </Text>

            {Array.isArray(member?.appointment_letter) &&
            member?.appointment_letter.length > 0 ? (
              <Button
                fz="caption_l"
                size="compact-sm"
                variant="subtle"
                bg="blue.1"
                c="blue.10"
                radius={theme.radius.xxl}
                fw={500}
                leftSection={<IconFileText size="18" />}
              >
                {member?.appointment_letter[0]?.title?.slice(0, 20)}
              </Button>
            ) : (
              <Button
                fz="caption_l"
                size="compact-sm"
                variant="subtle"
                bg="red.1"
                radius={theme.radius.xxl}
                fw={500}
                c="red.10"
                leftSection={<IconAlertTriangleFilled size="18" />}
              >
                No Appointment Letter
              </Button>
            )}
          </Group>
        </Flex>
        {isMoreDetailOpened && (
          <>
            <Divider my="xs" color="gray.2" />
            <Flex justify="space-between" align="start">
              <Stack gap={0}>
                <Text size="caption_l" fw={400} c="dimmed">
                  Technical Expertise
                </Text>
                <HoverCard
                  width={rem(232)}
                  withArrow
                  shadow="md"
                  radius={'md'}
                  disabled={
                    member?.profile?.technical_expertise?.length === 0 ||
                    (member?.profile?.technical_expertise &&
                      member?.profile?.technical_expertise?.length === 1)
                  }
                >
                  <HoverCard.Target>
                    <Button
                      color={
                        member?.profile?.technical_expertise?.length === 0
                          ? 'red'
                          : 'gray'
                      }
                      variant="light"
                      fw={500}
                      fz="caption_m"
                      size="compact-xs"
                      leftSection={<IconCircleCheck size={14} stroke={2} />}
                    >
                      {Array.isArray(member?.profile?.technical_expertise) &&
                      member?.profile?.technical_expertise?.length === 0
                        ? 'Missing Technical Expertise'
                        : Array.isArray(member?.profile?.technical_expertise) &&
                            member?.profile?.technical_expertise &&
                            member?.profile?.technical_expertise?.length > 1
                          ? member?.profile?.technical_expertise?.length +
                            ' added'
                          : Array.isArray(
                                member?.profile?.technical_expertise,
                              ) &&
                              member?.profile?.technical_expertise.length === 1
                            ? member?.profile?.technical_expertise[0].name
                            : ''}
                    </Button>
                  </HoverCard.Target>
                  <HoverCard.Dropdown>
                    <Stack gap={rem(2)}>
                      <Text size="caption_m" fw={500}>
                        Technical Expertise
                      </Text>
                      <Group gap={0}>
                        {member?.profile?.technical_expertise?.map(
                          (element, index) => (
                            <Text
                              key={index}
                              size="caption_m"
                              fw={400}
                              c={'gray'}
                            >
                              {element?.name}
                              {Array.isArray(
                                member?.profile?.technical_expertise,
                              ) &&
                                index <
                                  member.profile.technical_expertise.length -
                                    1 &&
                                ', '}
                            </Text>
                          ),
                        )}
                      </Group>
                    </Stack>
                  </HoverCard.Dropdown>
                </HoverCard>
              </Stack>
              <Stack gap={0}>
                <Text size="caption_l" fw={400} c="dimmed">
                  Type of Training/Certificate
                </Text>

                <Group gap={rem(2)}>
                  <Button
                    c={
                      missing_certs?.length && !acquired_certs?.length
                        ? 'red.10'
                        : 'green.10'
                    }
                    bg={
                      missing_certs?.length && !acquired_certs?.length
                        ? 'red.1'
                        : 'green.1'
                    }
                    variant="light"
                    fw={500}
                    fz="caption_m"
                    size="compact-xs"
                    leftSection={
                      missing_certs?.length && !acquired_certs?.length ? (
                        <IconAlertTriangleFilled size={16} />
                      ) : (
                        ''
                      )
                    }
                  >
                    {missing_certs?.length && !acquired_certs?.length ? (
                      <Text
                        fz="caption_m"
                        c={missing_certs?.length ? 'red.10' : 'gray.10'}
                      >
                        {missing_certs?.[0]}
                      </Text>
                    ) : (
                      <Text fz="caption_m">{acquired_certs?.[0]}</Text>
                    )}
                  </Button>
                  {(missing_certs?.length > 1 ||
                    acquired_certs?.length > 1) && (
                    <HoverCard withArrow>
                      <HoverCardTarget>
                        <Button
                          c={
                            missing_certs?.length > 1 && !acquired_certs?.length
                              ? 'red.10'
                              : 'green.10'
                          }
                          bg={
                            missing_certs?.length > 1 && !acquired_certs?.length
                              ? 'red.1'
                              : 'green.1'
                          }
                          variant="light"
                          fw={500}
                          fz="caption_m"
                          size="compact-xs"
                        >
                          +
                          {missing_certs?.length && !acquired_certs?.length
                            ? missing_certs?.length - 1
                            : acquired_certs?.length - 1}{' '}
                          more
                        </Button>
                      </HoverCardTarget>
                      <HoverCardDropdown
                        bg={
                          missing_certs?.length && !acquired_certs?.length
                            ? 'red.0'
                            : 'green.0'
                        }
                        style={{
                          border:
                            missing_certs?.length && !acquired_certs?.length
                              ? '1px solid var(--mantine-color-red-4)'
                              : '1px solid var(--mantine-color-green-4)',
                          boxShadow: 'var(--mantine-shadow-md)',
                        }}
                      >
                        {(missing_certs?.length && !acquired_certs?.length
                          ? missing_certs
                          : acquired_certs
                        )
                          ?.slice(1)
                          .map((e, i, arr) => (
                            <Text
                              key={i}
                              fz="caption_m"
                              c={
                                missing_certs?.length && !acquired_certs?.length
                                  ? 'red.10'
                                  : 'green.10'
                              }
                            >
                              {e}
                              {i < arr.length - 1 ? ',' : ''}
                            </Text>
                          ))}
                      </HoverCardDropdown>
                    </HoverCard>
                  )}
                </Group>
              </Stack>
              <Stack gap={0}>
                <Text size="caption_l" fw={400} c="dimmed">
                  Institution Affiliation
                </Text>
                <Text size="caption_l" fw={400}>
                  {member?.same_institution_affiliation ? 'Yes' : 'No'}
                </Text>
              </Stack>
            </Flex>
          </>
        )}
      </Stack>
    </FormGeneratorWithIrcEditWrapper>
  );
}
