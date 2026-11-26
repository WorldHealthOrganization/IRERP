import {
  PROTOCOL_FORM_ROUTE_STEPS,
  PROTOCOL_FORM_SUBMISSION_TYPE,
} from '@/constants/protocols';
import { PROTOCOL_SUBMISSION_FORM_ROUTE, ROUTEMAP } from '@/route-names';
import Navmenu from '@components/Navmenu';
import { Button, Stack, Text, rem } from '@mantine/core';
import { IconCash, IconNotes } from '@tabler/icons-react';
import { createRoutePath } from '@utils/route.utils';
import { Link } from 'react-router-dom';
interface SidebarMyProtocolsProps {
  /** The user has review payments (drives My Review Payments) */
  hasReviewPayments?: boolean;
}

const SidebarMyProtocols = ({
  hasReviewPayments = false,
}: SidebarMyProtocolsProps) => {
  return (
    <Stack gap={0}>
      <Text fw={500} fz="caption_l" c="dimmed" mb={rem(8)} py={rem(6)}>
        MY PROTOCOLS
      </Text>
      <Navmenu
        path={'/auth/protocols/me'}
        icon={<IconNotes size={20} color="gray" />}
        label={
          <Text fz="caption_l" fw={500}>
            Protocols
          </Text>
        }
      />
      <Navmenu
        path={'/auth/assigned-protocols'}
        icon={<IconNotes size={20} color="gray" />}
        label={
          <Text fz="caption_l" fw={500}>
            Assigned Protocols
          </Text>
        }
      />
      {hasReviewPayments && (
        <Navmenu
          path={ROUTEMAP.AUTH_MY_REVIEW_PAYMENTS_ROUTE}
          icon={<IconCash size={20} color="gray" />}
          label={
            <Text fz="caption_l" fw={500}>
              My Review Payments
            </Text>
          }
        />
      )}
      <Stack py={rem(10)} align="center">
        <Button
          w="100%"
          fz="sm"
          component={Link}
          to={createRoutePath(
            {
              type: PROTOCOL_FORM_SUBMISSION_TYPE.INITIAL,
              step: PROTOCOL_FORM_ROUTE_STEPS.ABOUT_YOUR_RESEARCH,
            },
            PROTOCOL_SUBMISSION_FORM_ROUTE,
          )}
        >
          Submit New Protocol
        </Button>
      </Stack>
    </Stack>
  );
};
export default SidebarMyProtocols;
