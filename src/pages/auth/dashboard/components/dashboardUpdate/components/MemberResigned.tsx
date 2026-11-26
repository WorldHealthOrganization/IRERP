import { TDashboard } from '@/validations/dashboard.validation';
import { Box, Button, Card, rem, Text, useMantineTheme } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

export default function MemberResigned({ data }: { data: TDashboard }) {
  const theme = useMantineTheme();
  const navigate = useNavigate();
  return (
    <Card
      radius={theme.radius.xl}
      p={rem(8)}
      style={{
        border: '1px solid transparent',
        borderColor: theme.colors.orange[7],
      }}
      bg="orange.0"
    >
      <Text c="orange.9" fz="caption_l" mb={rem(8)} fw={500}>
        Member Resigned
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
        <Text fz="caption_l" mb="xs" c="dimmed">
          One or more members have recently resigned. To maintain compliance,
          assign replacements or update roles accordingly.
        </Text>

        {(data.role === 'admin' || data.role === 'secretary_admin') && (
          <Button
            variant="outline"
            size="compact-md"
            fw={500}
            fz="caption_l"
            c="black"
            style={{
              borderColor: theme.colors.gray[3],
            }}
            onClick={() => navigate(`/auth/irc/${data.id}/membership`)}
          >
            Manage Membership
          </Button>
        )}
      </Box>
    </Card>
  );
}
