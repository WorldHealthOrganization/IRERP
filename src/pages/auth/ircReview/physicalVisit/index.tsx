import noPhysicalVisit from '@/assets/ircReview/submission-review.png';
import { IListReponse } from '@/interface/api.interface';
import { TPhysicalVisit } from '@/validations/physicalVisit.validation';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import {
  Box,
  Button,
  Grid,
  HoverCard,
  Image,
  rem,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { useRolePermission } from '@utils/rolePermissions';
import { useParams } from 'react-router-dom';
import PhysicalVisitModal from './PhysicalVisitModal';
import PhysicalVisitTimeline from './physicalVisitTimeline';

const PhysicalVisit = () => {
  const { id } = useParams();
  const { settings } = usePlatformSettings();
  const { checkPermission, isSuperAdmin } = useRolePermission({ ircId: id });

  const ircDetails = useIrc({
    ircId: id as ID,
    options: { enabled: !!id },
  });

  const physicalVisitLogs = useFetch<'get', IListReponse<TPhysicalVisit>>(
    `physical-visits/logs`,
    'get',
    {
      enabled: !!id,
    },
    `irc=${id}&limit=all`,
  ).data;

  const physicalVisit = useFetch<'get', IListReponse<TPhysicalVisit>>(
    `/physical-visits/`,
    'get',
    {
      enabled: isSuperAdmin && !!id,
    },
    `irc=${id}`,
  ).data;

  const latestData = physicalVisit?.data?.results?.length
    ? physicalVisit.data.results.reduce((latest, current) =>
        new Date(current.created_date as string) >
        new Date(latest.created_date as string)
          ? current
          : latest,
      )
    : null;

  return (
    <>
      <Grid>
        {!physicalVisitLogs?.data?.results ||
          (physicalVisitLogs?.data?.results.length > 0 && isSuperAdmin && (
            <Grid.Col span={3}>
              <Stack justify="start" gap={rem(8)}>
                <Text size="body_l" fw={500}>
                  <Translation tkey="physicalVisit.title" />
                </Text>
                <Text size="body_s" fw={400} c={'gray'}>
                  <Translation
                    tkey="physicalVisit.desc"
                    options={{
                      IRC: settings?.erc_name,
                    }}
                  />
                </Text>
                <HoverCard
                  width={230}
                  radius={'lg'}
                  shadow="md"
                  withArrow
                  openDelay={200}
                  closeDelay={400}
                >
                  <HoverCard.Target>
                    <Box>
                      <Button
                        variant="default"
                        w={'fit-content'}
                        size="md"
                        fs={'body_s'}
                        fw={500}
                        onClick={() =>
                          modals.open({
                            modalId: 'physical-visit',
                            size: 'md',
                            children: (
                              <PhysicalVisitModal ircAction="pending" />
                            ),
                            centered: true,
                            padding: 0,
                            withCloseButton: false,
                          })
                        }
                        disabled={
                          latestData?.status === 'pending' ||
                          ircDetails?.data?.data?.irc_status === 'inactive' ||
                          ircDetails?.data?.data?.irc_status === 'rejected'
                        }
                      >
                        <Translation tkey="physicalVisit.buttonText.title" />
                      </Button>
                    </Box>
                  </HoverCard.Target>
                  {latestData?.status === 'pending' && (
                    <HoverCard.Dropdown>
                      <Stack gap={0}>
                        <Text size="caption_m" fw={500}>
                          A physical visit is already scheduled.
                        </Text>
                        <Text size="caption_m" fw={400} c={'gray'}>
                          Please complete or cancel the pending visit before
                          scheduling a new one.
                        </Text>
                      </Stack>
                    </HoverCard.Dropdown>
                  )}
                </HoverCard>
              </Stack>
            </Grid.Col>
          ))}

        {!physicalVisitLogs?.data?.results ||
        physicalVisitLogs?.data?.results.length === 0 ? (
          isSuperAdmin && (
            <Grid.Col span={12}>
              <Box p={'xl'}>
                <Stack align="center" gap={rem(2)}>
                  <Image
                    src={noPhysicalVisit}
                    alt={'noPhysicalVisit'}
                    h={110}
                    w={110}
                    mb={rem(8)}
                  />
                  <Text size="body_l" fw={500} ta={'center'}>
                    Physical Visits Log
                  </Text>
                  <Text fz="body_s" c={'dimmed'}>
                    No physical visits have been recorded for this{' '}
                    {settings?.erc_name} yet.{' '}
                  </Text>
                  <Text
                    size="caption_l"
                    fw={400}
                    c={'gray'}
                    ta={'center'}
                    mb="sm"
                  >
                    If a visit required, schedule one now.
                  </Text>
                  <Button
                    w={'fit-content'}
                    size="md"
                    fs={'body_s'}
                    fw={500}
                    onClick={() =>
                      modals.open({
                        modalId: 'physical-visit',
                        size: 'md',
                        children: <PhysicalVisitModal />,
                        centered: true,
                        padding: 0,
                        withCloseButton: false,
                      })
                    }
                    disabled={
                      latestData?.status === 'pending' ||
                      ircDetails?.data?.data?.irc_status === 'inactive' ||
                      ircDetails?.data?.data?.irc_status === 'rejected'
                    }
                  >
                    <Translation tkey="physicalVisit.buttonText.title" />
                  </Button>
                </Stack>
              </Box>
            </Grid.Col>
          )
        ) : (
          <Grid.Col span={isSuperAdmin ? 9 : 12}>
            <PhysicalVisitTimeline is_superuser={isSuperAdmin} />
          </Grid.Col>
        )}
      </Grid>
      {!physicalVisitLogs?.data?.results ||
        (physicalVisitLogs?.data?.results?.length === 0 &&
          checkPermission(['admin', 'secretary_admin']) && (
            <Box p={'xl'}>
              <Stack align="center" gap={rem(4)}>
                <Image
                  src={noPhysicalVisit}
                  alt={''}
                  h={110}
                  w={110}
                  mb={rem(8)}
                />
                <Text size="body_l" fw={500} ta={'center'}>
                  Physical Visits Log
                </Text>
                <Text fz="body_s">
                  No physical visits have been recorded for this{' '}
                  {settings?.erc_name} yet.{' '}
                </Text>
                <Text size="caption_l" fw={400} c={'gray'} ta={'center'}>
                  Super Admins can schedule and update visits when necessary.
                </Text>
              </Stack>
            </Box>
          ))}
    </>
  );
};

export default PhysicalVisit;
