import { usePlatformSettings } from '@hooks/useAppSettings';
import useIrc from '@hooks/useIrc';
import { Divider, Grid, rem, Text } from '@mantine/core';
import normalizeSnakeCase from '@utils/normalizeSnakeCase';
import { useSearchParams } from 'react-router-dom';

export function PostApproval() {
  const [searchParams] = useSearchParams();
  const ircDetails = useIrc({
    ircId: searchParams.get('id') as ID,
    options: { enabled: !!searchParams.get('id') },
  });
  const settings = usePlatformSettings();

  return (
    <>
      <Grid data-testid="details-post-approval">
        <Grid.Col span={6}>
          <Text size="caption_l" fw={500}>
            Jurisdiction Scope
          </Text>
          <Text size="body_s" fw={400} c={'gray'}>
            {normalizeSnakeCase(
              ircDetails?.data?.data?.juridiction_scope as string,
            )}
          </Text>
        </Grid.Col>
        {ircDetails?.data?.data?.juridiction_department_name && (
          <Grid.Col span={6}>
            <Text size="caption_l" fw={500}>
              Department name
            </Text>
            <Text size="body_s" fw={400} c={'gray'}>
              {normalizeSnakeCase(
                ircDetails?.data?.data?.juridiction_department_name as string,
              )}
            </Text>
          </Grid.Col>
        )}
        <Grid.Col span={6}>
          <Text size="caption_l" fw={500}>
            {settings.settings?.erc_name ? settings.settings?.erc_name : 'IRC'}{' '}
            Name
          </Text>
          <Text size="body_s" fw={400} c={'gray'}>
            {ircDetails?.data?.data?.name}
          </Text>
        </Grid.Col>
        {!ircDetails?.data?.data?.is_new_irc && (
          <Grid.Col span={6}>
            <Text size="caption_l" fw={500}>
              Year of Establishment
            </Text>
            <Text size="body_s" fw={400} c={'gray'}>
              {ircDetails?.data?.data?.estd_year}
            </Text>
          </Grid.Col>
        )}
        <Grid.Col span={12}>
          <Text size="caption_l" fw={500}>
            Type of commitee
          </Text>
          <Text size="body_s" fw={400} c={'gray'}>
            {ircDetails?.data?.data?.committee_name}
          </Text>
        </Grid.Col>
      </Grid>
      <Divider my={rem(24)} />
    </>
  );
}
