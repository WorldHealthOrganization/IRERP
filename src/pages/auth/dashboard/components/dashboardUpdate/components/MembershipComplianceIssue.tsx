import { TDashboard } from '@/validations/dashboard.validation';
import { Box, Button, Card, rem, Text, useMantineTheme } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

export default function MembershipComplianceIssue({
  data,
}: {
  data: TDashboard;
}) {
  const theme = useMantineTheme();
  const navigate = useNavigate();
  return (
    <>
      <Card
        radius={theme.radius.xl}
        p={rem(8)}
        style={{
          border: '1px solid transparent',
          borderColor: theme.colors.red[7],
        }}
        bg="red.0"
      >
        <Text c="red.9" fz="caption_l" mb={rem(8)} fw={500}>
          Membership Compliance Issue
        </Text>
        <Box
          p={rem(16)}
          bg="red.1"
          style={{
            borderRadius: theme.radius.xl,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {data.role === 'admin' || data.role === 'secretary_admin' ? (
            <Text fz="caption_l" c="red.9" mb="xs">
              <strong>{data?.name || ''}</strong> is active but{' '}
              <strong>cannot accept new protocol submissions</strong> until
              compliance issues with membership roles are resolved. Assign
              missing roles to regain eligibility.
            </Text>
          ) : (
            <Text fz="caption_l" c="red.9" mb="xs">
              <strong>{data.name}</strong> is active but cannot accept new
              protocol submissions until compliance issues with membership roles
              are resolved.
            </Text>
          )}

          {(data.role === 'admin' || data.role === 'secretary_admin') && (
            <Button
              bg="white"
              size="compact-md"
              fw={500}
              fz="caption_l"
              c="black"
              onClick={() => navigate(`/auth/irc/${data.id}/membership`)}
            >
              Resolve Membership Issues
            </Button>
          )}
        </Box>
      </Card>
    </>
  );
}
