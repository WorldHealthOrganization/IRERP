import { TDashboard } from '@/validations/dashboard.validation';
import StartRenewalButton from '@components/IRC/startRenewalButton';
import { usePlatformSettings } from '@hooks/useAppSettings';
import {
  Box,
  Button,
  Card,
  rem,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import RenewalSubmitted from '@pages/auth/dashboard/globalDashboard/component/renewalSubmitted';
import { useNavigate } from 'react-router-dom';

export default function Renewal({ data }: { data: TDashboard }) {
  const theme = useMantineTheme();
  const navigate = useNavigate();

  const { settings } = usePlatformSettings();
  return (
    <>
      {data.under_renewal ? (
        data.renewal_stage === 'pending_resubmission' ? (
          <Card
            radius={theme.radius.xl}
            p={rem(8)}
            style={{
              border: '1px solid transparent',
              borderColor: data.has_renewal_files
                ? theme.colors.green[7]
                : theme.colors.red[7],
            }}
            bg={data?.has_renewal_files ? 'green.1' : 'red.1'}
            w="100%"
          >
            <Text
              c={data?.has_renewal_files ? 'green.9' : 'red.9'}
              fz="caption_l"
              mb={rem(8)}
              fw={500}
            >
              Renewal to Submit Renewal
            </Text>
            <Box
              p={rem(16)}
              bg="white"
              style={{
                borderRadius: theme.radius.xl,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {data?.has_renewal_files ? (
                <Text fz="caption_l" c="dimmed">
                  All required documents are uploaded. Submit now to complete
                  the renewal process.
                </Text>
              ) : (
                <Text fz="caption_l" c="dimmed">
                  Please upload all the required documents in order to submit
                  for renewal.
                </Text>
              )}

              <Stack gap={rem(6)} maw={200}>
                <Text fz="caption_l" c="dimmed" fw={500}>
                  <strong>Deadline:in {data.renewal_deadline} days</strong>
                </Text>
                {(data.role === 'admin' || data.role === 'secretary_admin') && (
                  <Button
                    fz="caption_l"
                    size="compact-md"
                    onClick={() => navigate(`/auth/irc/${data.id}/summary`)}
                  >
                    <Text fz="caption_l" fw={500}>
                      {data?.has_renewal_files
                        ? 'Submit for Renewal'
                        : 'Upload & Submit'}
                    </Text>
                  </Button>
                )}
              </Stack>
            </Box>
          </Card>
        ) : (
          <Card
            radius={theme.radius.xl}
            p={rem(8)}
            style={{
              border: '1px solid transparent',
              borderColor: theme.colors.gray[4],
            }}
            bg="gray.1"
            w="100%"
          >
            <Text c="gray.9" fz="caption_l" mb={rem(8)} fw={500}>
              Renewal
            </Text>
            <RenewalSubmitted />
          </Card>
        )
      ) : (
        <Card
          radius={theme.radius.xl}
          p={rem(8)}
          style={{
            border: '1px solid transparent',
            borderColor: theme.colors.orange[7],
          }}
          bg="orange.0"
          w="100%"
        >
          <Text c="orange.9" fz="caption_l" mb={rem(8)} fw={500}>
            Renewal Deadline Approaching
          </Text>
          <Box
            p={rem(16)}
            bg="white"
            style={{
              borderRadius: theme.radius.xl,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {data.role === 'admin' || data.role === 'secretary_admin' ? (
              <Text fz="caption_l" mb="xs" c="dimmed">
                {settings?.erc_name} renewal is{' '}
                <strong>due in {data?.renewal_deadline} days</strong>. Start the
                renewal process now.
              </Text>
            ) : (
              <Text fz="caption_l" mb="xs" c="dimmed">
                {settings?.erc_name} renewal is <strong>due in 24 days.</strong>
              </Text>
            )}

            {(data.role === 'admin' || data.role === 'secretary_admin') && (
              <Stack onClick={() => navigate(`/auth/irc/${data.id}/summary`)}>
                <StartRenewalButton
                  title="Prepare for Renewal"
                  isOutsideOfIrcSummary
                />
              </Stack>
            )}
          </Box>
        </Card>
      )}
    </>
  );
}
