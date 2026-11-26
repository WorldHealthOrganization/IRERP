import { IListReponse } from '@/interface/api.interface';
import { TDashboard } from '@/validations/dashboard.validation';
import StartRenewalButton from '@components/IRC/startRenewalButton';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import { Card, Flex, Grid, rem, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';

export default function RenewalNotice() {
  const { id } = useParams();
  const settings = usePlatformSettings();
  const dashboardData = useFetch<'get', IListReponse<TDashboard>>(
    '/dashboard',
    'get',
  );
  const isRenewalRequired = dashboardData?.data?.data?.results?.find(
    (item: TDashboard) => String(item?.id) === String(id),
  )?.renewal_warning;

  if (!isRenewalRequired) return null;

  return (
    <Stack
      gap="xs"
      bg="blue.0"
      p={rem(8)}
      data-testid="renewal-notice"
      style={(theme) => ({
        border: '1px solid transparent',
        borderColor: theme.colors.blue[7],
        borderRadius: theme.radius.md,
      })}
    >
      <Text fz="caption_l" fw={500} c="blue.10">
        <Translation tkey="activeSummaryContent.header" />
      </Text>
      <Card radius="md" shadow="0">
        <Grid>
          <Grid.Col span={9}>
            <Flex align="flex-start">
              <ThemeIcon variant="subtle" mr={rem(16)}>
                <ThemeIcon variant="subtle" color="blue">
                  <IconRefresh />
                </ThemeIcon>
              </ThemeIcon>
              <Stack gap={rem(0)}>
                <Text fw={500} fz="caption_l" mb={rem(6)}>
                  <Translation
                    tkey="activeSummaryContent.cardTitle"
                    options={{
                      IRC: settings.settings?.erc_name
                        ? settings.settings?.erc_name
                        : 'IRC',
                    }}
                  />
                </Text>
                <Text c="dimmed" fz="body_s">
                  <Translation
                    tkey="activeSummaryContent.cardSubTitle"
                    options={{
                      IRC: settings.settings?.erc_name
                        ? settings.settings?.erc_name
                        : 'IRC',
                    }}
                  />
                </Text>
                <Text c="dimmed" fz="body_s">
                  <Translation tkey="activeSummaryContent.cardDesc" />
                </Text>
              </Stack>
            </Flex>
          </Grid.Col>
          <Grid.Col span={3}>
            <StartRenewalButton />
          </Grid.Col>
        </Grid>
      </Card>
    </Stack>
  );
}
