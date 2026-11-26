import { IListReponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import { TSystemValidationIssues } from '@/validations/systemIssues.validation';
import useFetch from '@hooks/useFetch';
import { useUserQuery } from '@hooks/useUserQuery';
import {
  Badge,
  Button,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
  useMantineTheme,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconClockHour3,
  IconOctagonMinus,
  IconRefresh,
  IconRosetteDiscountCheck,
  IconRosetteDiscountCheckFilled,
  IconWalk,
} from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';
import { formatDate } from '@utils/date.utils';
import { IRCSTATUS, formatIrcName, getIrcStatus } from '@utils/irc.utils';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useRolePermission } from '@utils/rolePermissions';
import { useNavigate } from 'react-router-dom';
import IrcLogo from './components/IrcLogo';
import TopbarSkeleton from './components/TopbarSkeleton';
import useFollowUps from './hooks/useFollowUps';
import IrcActions from './IrcActions';
import PhysicalVisitModal from './physicalVisit/PhysicalVisitModal';

const IrcReviewTopbar = ({
  irc,
  isLoading,
}: {
  irc?: IRC;
  isLoading: boolean;
}) => {
  const navigate = useNavigate();
  const theme = useMantineTheme();
  const userData = useUserQuery();
  const { isSuperAdmin } = useRolePermission({ ircId: irc?.id });
  const followUps = useFollowUps({
    irc: irc?.id as ID,
    isSuperAdmin,
    isRenewal: irc?.under_renewal,
    options: { enabled: !!irc?.id },
  });

  const systemValidationIssues = useFetch<
    'get',
    IListReponse<TSystemValidationIssues>
  >(`/irc/${irc?.id}/system-validation/`, 'get', {
    enabled: !!irc?.id,
  });

  if (isLoading || !irc) {
    return <TopbarSkeleton />;
  }

  const ircStatus = getIrcStatus(irc);

  const isActiveMember = irc?.irc_member?.some(
    (member) =>
      String(member.profile?.id) === String(userData?.data?.data?.id) &&
      member?.status === 'active',
  );

  return (
    <>
      <Flex
        direction={{ base: 'column', sm: 'row' }}
        justify="space-between"
        align="flex-start"
        p="md"
        w="full"
        gap="md"
      >
        <Flex flex={1} gap={rem(16)} miw={0} align="center">
          <IrcLogo irc={irc} />
          <Flex direction="column" gap={rem(4)} flex={1}>
            <Title
              order={5}
              w={'100%'}
              textWrap="wrap"
              style={{ overflowWrap: 'break-word', wordBreak: 'break-word' }}
            >
              {formatIrcName(irc?.name, irc?.district)}
            </Title>
            <Stack gap={rem(4)} w="fit-content">
              {irc?.irc_status === 'active' ? (
                <Text fz="body_s" c="gray" fw={400}>
                  ID: - {irc?.irc_number}
                  {' // '} Approved On: {formatDate(irc?.approved_date)}
                </Text>
              ) : (
                <Text fz="caption_l" c="gray" fw={500}>
                  Submission Date: {formatDate(irc?.submission_date)}
                </Text>
              )}
              <Text fz={'caption_l'} c={'gray'} fw={500}>
                Submitted By:{' '}
                <Tooltip label="View profile" position="right" withArrow>
                  <Text
                    component="span"
                    fz={'caption_l'}
                    c={'gray.7'}
                    fw={500}
                    className="cursor-pointer"
                    style={{
                      textDecoration: 'underline',
                      textDecorationStyle: 'solid',
                    }}
                    onClick={() => {
                      navigate(`/auth/user/profile?id=${irc?.profile_id}`);
                    }}
                  >
                    {irc?.created_by_fullname}
                  </Text>
                </Tooltip>
              </Text>
              <Group gap={rem(10)} mt={rem(4)}>
                {ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) && (
                  <Badge
                    tt={'none'}
                    radius={'lg'}
                    size={rem(24)}
                    bg={irc?.is_new_irc ? 'blue.1' : 'purple.1'}
                    px={rem(12)}
                    fz="caption_m"
                    fw={500}
                    c={irc?.is_new_irc ? 'blue.10' : 'purple.10'}
                  >
                    {irc?.is_new_irc ? 'New Registration' : 'Onboarding'}
                  </Badge>
                )}

                <Badge
                  size={rem(24)}
                  radius={'lg'}
                  px={rem(12)}
                  tt={'capitalize'}
                  fw={'caption_l'}
                  color={
                    ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) ||
                    ircStatus?.includes(IRCSTATUS.INACTIVE)
                      ? theme?.colors?.gray[1]
                      : ircStatus?.includes(IRCSTATUS.ACTIVE)
                        ? theme?.colors?.green[2]
                        : ircStatus?.includes(IRCSTATUS.REJECTED)
                          ? theme?.colors?.red[2]
                          : theme?.colors?.gray[1]
                  }
                  variant="filled"
                  leftSection={
                    ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) ||
                    ircStatus?.includes(IRCSTATUS.INACTIVE) ? (
                      <IconClockHour3 color="gray" size={15} />
                    ) : ircStatus?.includes(IRCSTATUS.ACTIVE) ? (
                      <IconRosetteDiscountCheckFilled
                        color={theme?.colors?.green[10]}
                        size={15}
                      />
                    ) : ircStatus?.includes(IRCSTATUS.REJECTED) ? (
                      <IconOctagonMinus
                        color={theme?.colors?.red[10]}
                        size={15}
                      />
                    ) : (
                      <IconClockHour3 color="gray" size={15} />
                    )
                  }
                >
                  <Text
                    size="xs"
                    c={
                      ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) ||
                      ircStatus?.includes(IRCSTATUS.INACTIVE)
                        ? 'gray'
                        : ircStatus?.includes(IRCSTATUS.ACTIVE)
                          ? theme?.colors?.green[10]
                          : ircStatus?.includes(IRCSTATUS.REJECTED)
                            ? theme?.colors?.red[10]
                            : 'gray'
                    }
                    fw={500}
                    ta="center"
                  >
                    {normalizeSnakeCase(irc?.irc_status ?? '')}
                  </Text>
                </Badge>
                {ircStatus?.includes(IRCSTATUS.PENDING_APPROVAL) &&
                  irc?.completed_physical_visit && (
                    <Badge
                      fz="caption_m"
                      radius={'lg'}
                      tt={'capitalize'}
                      px={rem(12)}
                      ta="center"
                      size={rem(24)}
                      fw={500}
                      c={theme.colors.blue[10]}
                      variant="filled"
                      bg={theme.colors.blue[1]}
                      leftSection={
                        <ThemeIcon
                          variant="transparent"
                          color={theme.colors.blue[10]}
                          size={16}
                        >
                          <IconRosetteDiscountCheck />
                        </ThemeIcon>
                      }
                    >
                      Physically Inspected
                    </Badge>
                  )}
                {irc?.marked_for_physical_visit && (
                  <Button
                    fz="caption_m"
                    radius={'lg'}
                    px={rem(12)}
                    ta="center"
                    c={ircStatus ? 'purple.10' : 'black'}
                    size={rem(24)}
                    fw={500}
                    variant="outline"
                    bg={irc?.marked_for_physical_visit ? 'purple.1' : 'gray.1'}
                    disabled={
                      isNotEmptyArray(
                        systemValidationIssues?.data?.data?.results.concat(),
                      ) ||
                      isNotEmptyArray(followUps?.allFollowUps) ||
                      irc?.marked_for_physical_visit
                    }
                    leftSection={
                      <ThemeIcon
                        variant="transparent"
                        color={
                          irc?.marked_for_physical_visit
                            ? theme.colors.purple[10]
                            : theme.colors.gray[10]
                        }
                        size={16}
                      >
                        <IconWalk />
                      </ThemeIcon>
                    }
                    onClick={() =>
                      modals.open({
                        modalId: 'physical-visit',
                        size: 'md',
                        children: <PhysicalVisitModal ircStatus="pending" />,
                        centered: true,
                        padding: 0,
                        withCloseButton: false,
                      })
                    }
                  >
                    Physical Visit Scheduled
                  </Button>
                )}
                {irc?.under_renewal && (
                  <Badge
                    fz="caption_m"
                    radius={'lg'}
                    tt={'capitalize'}
                    px={rem(12)}
                    ta="center"
                    size={rem(24)}
                    fw={500}
                    c={theme.colors.blue[10]}
                    variant="filled"
                    bg={theme.colors.blue[1]}
                    leftSection={
                      <ThemeIcon
                        variant="transparent"
                        color={theme.colors.blue[10]}
                        size={16}
                      >
                        <IconRefresh />
                      </ThemeIcon>
                    }
                  >
                    Under Renewal
                  </Badge>
                )}
              </Group>
            </Stack>
          </Flex>
        </Flex>
        {(isActiveMember || isSuperAdmin) && <IrcActions irc={irc} />}
      </Flex>
    </>
  );
};

export default IrcReviewTopbar;
