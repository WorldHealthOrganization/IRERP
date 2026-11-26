import { TDashboard } from '@/validations/dashboard.validation';
import { Box, Button, Card, rem, Text, useMantineTheme } from '@mantine/core';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

export default function UpcomingPhysicalVisit({ data }: { data: TDashboard }) {
  const theme = useMantineTheme();
  const navigate = useNavigate();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;

  return (
    <>
      <Card
        radius={theme.radius.xl}
        p={rem(8)}
        style={{
          border: '1px solid transparent',
          borderColor: theme.colors.purple[7],
        }}
        bg="purple.0"
      >
        <Text c="purple.9" fz="caption_l" mb={rem(8)} fw={500}>
          Upcoming Physical Visit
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
              A physical verification visit is scheduled for{' '}
              <strong>
                {dayjs(data?.upcoming_physical_visit?.scheduled_date).format(
                  dateFormat,
                )}
              </strong>
              . Ensure all compliance requirements are met before the visit.{' '}
              {data?.upcoming_physical_visit?.description?.trim() &&
                ` ${data?.upcoming_physical_visit?.description}`}
            </Text>
          ) : (
            <Text fz="caption_l" mb="xs" c="dimmed">
              A physical verification visit is scheduled for{' '}
              <strong>
                {dayjs(data?.upcoming_physical_visit?.scheduled_date).format(
                  dateFormat,
                )}
              </strong>
              . Ensure all compliance requirements are met before the visit.
            </Text>
          )}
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
              onClick={() => navigate(`/auth/irc/${data?.id}/physical-visit`)}
            >
              View Visit Details
            </Button>
          )}
        </Box>
      </Card>
    </>
  );
}
