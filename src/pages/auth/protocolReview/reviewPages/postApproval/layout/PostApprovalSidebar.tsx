import {
  POST_APPROVAL_REPORT_ROUTE_TYPES,
  PROTOCOL_POST_APPROVAL_TAB_TITLE,
} from '@/constants/protocols';
import { ProtocolPostApprovalParams } from '@/interface/protocol.interface';
import TabsSidebar from '@components/Tabs/TabsSidebar';
import {
  AppShell,
  Card,
  rem,
  ScrollAreaAutosize,
  TabsProps,
} from '@mantine/core';
import useProtocolReviewUtils from '@pages/auth/protocolReview/hooks/useProtocolReviewUtils';
import { useNavigate, useParams } from 'react-router-dom';
import { getProtocolPostApprovalRoute } from '../utils';

export default function PostApprovalSidebar() {
  const navigate = useNavigate();
  const { id, reportType } = useParams<ProtocolPostApprovalParams>();
  const currentStep =
    reportType ?? POST_APPROVAL_REPORT_ROUTE_TYPES.AMENDMENT_REQUESTS;
  const steps = Object.values(POST_APPROVAL_REPORT_ROUTE_TYPES);

  const handleChange: TabsProps['onChange'] = (value) => {
    if (!value) return;
    const route = getProtocolPostApprovalRoute({
      id,
      reportType: value as POST_APPROVAL_REPORT_ROUTE_TYPES,
    });
    navigate(route);
  };

  const { isAmendment } = useProtocolReviewUtils({
    protocolId: id,
  });

  return (
    <AppShell.Navbar bg="gray.0" px="md" py="lg" withBorder={false}>
      <Card bg="white" radius="xxl" p="sm" mt={rem(4)} shadow="sm">
        <ScrollAreaAutosize>
          <TabsSidebar
            value={currentStep}
            onChange={handleChange}
            tabList={steps}
            disableTab={
              isAmendment
                ? [
                    'protocol-deviations',
                    'serious-adverse-events',
                    'progress-reports',
                    'final-report',
                  ]
                : []
            }
            tabsTitle={PROTOCOL_POST_APPROVAL_TAB_TITLE}
            tabsListProps={{
              w: '100%',
            }}
          />
        </ScrollAreaAutosize>
      </Card>
    </AppShell.Navbar>
  );
}
