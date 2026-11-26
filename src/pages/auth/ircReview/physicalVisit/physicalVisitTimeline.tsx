import { IListReponse } from '@/interface/api.interface';
import { TPhysicalVisit } from '@/validations/physicalVisit.validation';
import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useIrc from '@hooks/useIrc';
import {
  Button,
  Card,
  Grid,
  Group,
  ScrollAreaAutosize,
  Stack,
  Text,
  Timeline,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  IconCalendar,
  IconOctagonMinus,
  IconRosetteDiscountCheckFilled,
  IconWalk,
} from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import CancelPhysicalVisit from './cancelPhysicalVisitModal';
import CompletePhysicalVisit from './competePhysicalVisitModal';
import StatusCard from './statusCard';

interface IPhysicalVisitProps {
  is_superuser?: boolean;
}
const PhysicalVisitTimeline = ({ is_superuser }: IPhysicalVisitProps) => {
  const { id } = useParams();
  const { checkPermission } = useRolePermission({ ircId: id });
  const ircDetails = useIrc({ ircId: id as ID, options: { enabled: !!id } });

  const physicalVisitLogs = useFetch<'get', IListReponse<TPhysicalVisit>>(
    `physical-visits/logs`,
    'get',
    {
      enabled: !!id,
    },
    `irc=${id}&limit=all`,
  ).data;

  return (
    <ScrollAreaAutosize mah={'60vh'} scrollbars="y">
      <Card px={0}>
        <Timeline active={-1} bulletSize={20} lineWidth={2}>
          {physicalVisitLogs?.data?.results.map(
            (visit: TPhysicalVisit, index: number, arr: TPhysicalVisit[]) => {
              const latestVisit = arr[0];

              return (
                <>
                  {visit.status === 'pending' && (
                    <Timeline.Item
                      lineVariant="dotted"
                      key={`date-${index}`}
                      bullet={<IconCalendar color="gray" />}
                      styles={{
                        itemBullet: { border: 'none' },
                      }}
                    >
                      <Grid align="flex-start">
                        <Grid.Col span="content" py={0} pl={0}>
                          <Text fw={500} size="sm" c="dimmed">
                            {dayjs(visit.date).format('YYYY/MM/DD')}
                          </Text>
                        </Grid.Col>
                        <Grid.Col span="auto" py={0}>
                          <Button
                            radius="md"
                            mb="xs"
                            size="compact-xs"
                            leftSection={<IconWalk size={14} />}
                            bg="purple.2"
                            c="purple.9"
                            style={{
                              pointerEvents: 'none',
                            }}
                          >
                            <Text fz="caption_m" fw={500}>
                              {' '}
                              <Translation tkey="pendingCardStatus.scheduleDateText" />
                            </Text>
                          </Button>
                          {visit === latestVisit &&
                            checkPermission(['super_admin']) && (
                              <Group>
                                <Button
                                  variant="light"
                                  leftSection={
                                    <IconOctagonMinus color="gray" />
                                  }
                                  onClick={() =>
                                    modals.open({
                                      modalId: 'cancel-visit',
                                      size: 'md',
                                      children: (
                                        <CancelPhysicalVisit ircAction="cancelled" />
                                      ),
                                      centered: true,
                                      padding: 0,
                                      withCloseButton: false,
                                    })
                                  }
                                  disabled={
                                    ircDetails?.data?.data?.irc_status ===
                                      'inactive' ||
                                    ircDetails?.data?.data?.irc_status ===
                                      'rejected'
                                  }
                                  bg="gray.1"
                                  fw={400}
                                  size="sm"
                                >
                                  <Translation tkey="pendingCardStatus.cancelBtn" />
                                </Button>

                                <Button
                                  size="sm"
                                  fw={400}
                                  onClick={() =>
                                    modals.open({
                                      modalId: 'complete-visit',
                                      size: 'md',
                                      children: (
                                        <CompletePhysicalVisit ircAction="completed" />
                                      ),
                                      centered: true,
                                      padding: 0,
                                      withCloseButton: false,
                                    })
                                  }
                                  disabled={
                                    ircDetails?.data?.data?.irc_status ===
                                      'inactive' ||
                                    ircDetails?.data?.data?.irc_status ===
                                      'rejected'
                                  }
                                >
                                  <Translation tkey="pendingCardStatus.doneBtn" />
                                </Button>
                              </Group>
                            )}
                        </Grid.Col>
                      </Grid>
                    </Timeline.Item>
                  )}
                  <Timeline.Item
                    styles={{
                      itemBullet: { border: 'none' },
                    }}
                    lineVariant="dotted"
                    key={index}
                    bullet={<IconCalendar color="gray" />}
                  >
                    <Grid align="flex-start" gutter="lg">
                      <Grid.Col span="content" pl={0} py={0}>
                        <Text fw={500} size="sm" c="dimmed">
                          {visit.status === 'pending' ||
                          visit.status === 'completed'
                            ? dayjs().format('YYYY/MM/DD')
                            : dayjs(visit.date).format('YYYY/MM/DD')}
                        </Text>
                      </Grid.Col>
                      <Grid.Col span="auto" py={0}>
                        <Stack w="100%" gap="xs">
                          <Button
                            radius="md"
                            w="fit-content"
                            size="compact-xs"
                            leftSection={
                              visit.status === 'pending' ? (
                                <IconWalk size={14} />
                              ) : visit.status === 'cancelled' ? (
                                <IconOctagonMinus size={14} />
                              ) : (
                                <IconRosetteDiscountCheckFilled size={14} />
                              )
                            }
                            bg={
                              visit?.status === 'pending'
                                ? 'gray.1'
                                : visit?.status === 'cancelled'
                                  ? 'red.2'
                                  : 'green.2'
                            }
                            c={
                              visit?.status === 'pending'
                                ? 'gray.9'
                                : visit?.status === 'cancelled'
                                  ? 'red.9'
                                  : 'green.9'
                            }
                            style={{
                              pointerEvents: 'none',
                            }}
                          >
                            <Text fz="caption_m" fw={500}>
                              {' '}
                              {visit.status === 'pending'
                                ? 'Physical Visit Initiated'
                                : visit.status.charAt(0).toUpperCase() +
                                  visit.status.slice(1)}
                            </Text>
                          </Button>

                          {visit.status === 'cancelled' && (
                            <StatusCard
                              visit={visit}
                              is_superuser={is_superuser}
                            />
                          )}

                          {visit.status === 'completed' && (
                            <StatusCard
                              visit={visit}
                              is_superuser={is_superuser}
                            />
                          )}
                          {visit.status === 'pending' && (
                            <StatusCard
                              visit={visit}
                              is_superuser={is_superuser}
                            />
                          )}
                        </Stack>
                      </Grid.Col>
                    </Grid>
                  </Timeline.Item>
                </>
              );
            },
          )}
        </Timeline>
      </Card>
    </ScrollAreaAutosize>
  );
};

export default PhysicalVisitTimeline;
