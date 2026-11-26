import nullImage from '@/assets/ircReview/submission-review.png';
import { ALL_IRCS_ROUTE } from '@/route-names';
import { TSuperAdminDashboard } from '@/validations/dashboard.validation';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  Badge,
  Button,
  Center,
  Divider,
  Flex,
  Group,
  Image,
  Paper,
  rem,
  ScrollArea,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { IconChartHistogram, IconChevronDown } from '@tabler/icons-react';
import { isNotEmptyArray } from '@utils/array.utils';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import ProtocolOversightBox from './protocolOversightBox';
const DetailBox = ({
  complianceData,
}: {
  complianceData: TSuperAdminDashboard;
}) => {
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const data = [{ value: 'last_30_days', label: 'Last 30 days' }];
  const { settings } = usePlatformSettings();
  return (
    <SimpleGrid cols={{ base: 1, md: 2 }} data-testid="mock-detail-box">
      <ProtocolOversightBox
        title={
          <Translation
            tkey="dashboard.detailBox.nonCompliancePending.title"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        }
        count={complianceData?.compliance?.pending_approval as number}
        color="bg-gradient-peach"
        desc={
          <Translation
            tkey="dashboard.detailBox.nonCompliancePending.desc"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        }
        view={true}
        onView={() =>
          navigate('/auth/ircs?status=pending_approval&is_compliant=false')
        }
      />
      <ProtocolOversightBox
        title={
          <Translation
            tkey="dashboard.detailBox.nonComplianceActive.title"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        }
        count={complianceData?.compliance?.active as number}
        color="bg-gradient-peach"
        desc={
          <Translation
            tkey="dashboard.detailBox.nonComplianceActive.desc"
            options={{
              IRC: settings?.erc_name,
            }}
          />
        }
        view={true}
        onView={() => navigate('/auth/ircs?status=active&is_compliant=false')}
      />

      <Paper withBorder p={rem(24)} h="100%">
        <Stack
          style={{
            borderRadius: theme.radius.md,
          }}
          h="100%"
        >
          <Flex justify="space-between">
            <Group>
              <IconChartHistogram color="gray" />
              <Text c="dimmed" fz="caption_l" fw={500}>
                <Translation tkey="dashboard.detailBox.member.title" />
              </Text>
            </Group>
            <Group>
              <Select
                rightSection={<IconChevronDown size={20} />}
                data={data}
                placeholder="Last 30 days"
                size="xs"
                w={120}
              />
              <Button
                variant="filled"
                bg="gray.0"
                size="compact-md"
                onClick={() =>
                  navigate(
                    ALL_IRCS_ROUTE + '?status=active&has_new_members=true',
                  )
                }
              >
                <Text c="black" fz="caption_l" fw={500}>
                  <Translation tkey="dashboard.detailBox.member.btnText" />
                </Text>
              </Button>
            </Group>
          </Flex>
          <Center flex={1}>
            <Stack align="center" gap={rem(0)}>
              <Title fw={600} order={5}>
                {complianceData?.members?.new}
              </Title>
              <Text c="dimmed" fw={500} fz="caption_l">
                <Translation
                  tkey="dashboard.detailBox.member.desc"
                  options={{
                    IRC: settings?.erc_name,
                  }}
                />
              </Text>
              <Text c="dimmed" fw={500} fz="caption_m">
                <Translation tkey="dashboard.detailBox.member.subDesc" />
              </Text>
            </Stack>
          </Center>
        </Stack>
      </Paper>
      <Paper withBorder p={rem(24)} h="100%">
        <Stack
          style={{
            borderRadius: theme.radius.md,
          }}
          h="100%"
        >
          <Flex justify="space-between">
            <Group>
              <IconChartHistogram color="gray" />
              <Text c="dimmed" fz="caption_l" fw={500}>
                <Translation tkey="dashboard.detailBox.physicalVisit.title" />
              </Text>
            </Group>
            <Group>
              <Select
                rightSection={<IconChevronDown size={20} />}
                data={data}
                placeholder="Last 30 days"
                size="xs"
                w={120}
              />
            </Group>
          </Flex>

          {isNotEmptyArray(
            complianceData?.physical_visit?.next_sheduled_physical_visit,
          ) ? (
            <ScrollArea
              h={250}
              scrollbarSize={rem(10)}
              offsetScrollbars
              scrollHideDelay={0}
            >
              <Stack py={rem(25)}>
                {complianceData?.physical_visit?.next_sheduled_physical_visit.map(
                  (item) => {
                    return (
                      <Stack key={item.id}>
                        <Group justify="space-between">
                          <Text size="caption_l" fw={500}>
                            {item.irc_name || ''}
                          </Text>
                          <Group>
                            <Badge bg="#FDEAD8" c="#AE590A">
                              {/* {item.scheduled_date as undefined} */}
                              {dayjs(item.scheduled_date).format('MMM D, YYYY')}
                            </Badge>
                            <Button
                              variant="filled"
                              bg="gray.0"
                              size="compact-md"
                              onClick={() =>
                                navigate(`/auth/irc/${item.irc}/physical-visit`)
                              }
                            >
                              <Text c="black" fz="caption_l" fw={500}>
                                <Translation tkey="dashboard.detailBox.physicalVisit.btnText" />
                              </Text>
                            </Button>
                          </Group>
                        </Group>
                        <Divider />
                      </Stack>
                    );
                  },
                )}
              </Stack>
            </ScrollArea>
          ) : (
            <Stack
              gap={0}
              flex={1}
              py={rem(16)}
              bg="gray.0"
              style={{
                borderRadius: theme.radius.md,
              }}
              align="center"
            >
              <Image
                src={nullImage}
                h={90}
                w={90}
                fit="contain"
                alt="No Data"
                mb={rem(16)}
              />

              <Text fz="body_s" mb={rem(6)}>
                Nothing Scheduled
              </Text>
              <Text fz="caption_l" c="dimmed">
                No physical visits have been logged for this IRC yet.
              </Text>
              <Text fz="caption_m" c="dimmed">
                If a visit is required, schedule one now.
              </Text>
            </Stack>
          )}
        </Stack>
      </Paper>
    </SimpleGrid>
  );
};

export default DetailBox;
