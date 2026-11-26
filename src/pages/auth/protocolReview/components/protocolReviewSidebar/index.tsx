import CommentIcon from '@/assets/components/CommentIcon';
import {
  PROTOCOL_REVIEW_ROUTE_STEPS,
  PROTOCOL_REVIEW_TABS,
  PROTOCOL_STATUS,
  ROLES,
} from '@/constants/protocols';
import { ProtocolReviewParams } from '@/interface/protocol.interface';
import { useAuthLayout } from '@/layouts/auth/auth.layout';
import TabsSidebar from '@components/Tabs/TabsSidebar';
import { usePageTotalCommentCount } from '@hooks/comments/usePageTotalCommentCount';
import {
  AppShell,
  Card,
  Group,
  rem,
  ScrollAreaAutosize,
  Stack,
  TabsProps,
  Text,
} from '@mantine/core';
import { useAppSettings } from '@pages/auth/settings/platformConfig/hooks/AppSetting';
import { getRouteSteps } from '@utils/protocol.utils';
import { kebabToSnakeCase } from '@utils/stringUtils';
import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import useProtocolReviewUtils from '../../hooks/useProtocolReviewUtils';
import { getProtocolReviewRoute } from '../../utils';
import RoutingSummary from './components/RoutingSummary';

export default function ProtocolReviewSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id, step, type } = useParams<ProtocolReviewParams>();
  const currentStep = step ?? PROTOCOL_REVIEW_ROUTE_STEPS.SUMMARY;
  const {
    protocol: protocolData,
    isLoading: isProtocolLoading,
    isReviewerRole,
    currentRole,
    isProtocolFeeRequired,
  } = useProtocolReviewUtils({
    protocolId: id,
  });
  const {
    commentCounts: totalCommentCount,
    commentsQuery: { isLoading: isCommentLoading },
    hasComments,
  } = usePageTotalCommentCount(id as ID);

  useAuthLayout(
    (options) => {
      if (options.navbar && hasComments) {
        options.navbar.width = 330;
      }
    },
    [hasComments, isCommentLoading],
  );

  const protocolAppSettings = useAppSettings('protocol_settings');
  const [steps] = useMemo(
    () =>
      getRouteSteps({
        options: {
          type: 'review',
          hasPayment:
            !!protocolAppSettings?.settings?.protocol_payment_required &&
            !!isProtocolFeeRequired,
          hasPostApproval:
            protocolData?.summary?.status === PROTOCOL_STATUS.APPROVED ||
            !!protocolData?.summary?.is_amendment,
          hasResearchTeam:
            !isReviewerRole ||
            !!protocolData?.tab_permissions?.allow_access_research_team,
          hasSponsor:
            !isReviewerRole ||
            !!protocolData?.tab_permissions?.allow_access_sponsor,
          hasReviewTab: ![
            ROLES.PRINCIPAL_INVESTIGATOR,
            ROLES.CO_PRINCIPAL_INVESTIGATOR,
            ROLES.SCIENTIFIC_CONTACT_PERSON,
            ROLES.PUBLIC_CONTACT_PERSON,
            ROLES.SUPERVISOR,
          ].includes(currentRole),
        },
      }),
    [
      protocolAppSettings?.settings?.protocol_payment_required,
      isProtocolLoading,
    ],
  );

  const handleChange: TabsProps['onChange'] = (value) => {
    if (!value) return;
    const route = getProtocolReviewRoute({
      id,
      type,
      step: value as PROTOCOL_REVIEW_ROUTE_STEPS,
    });

    navigate(route, {
      replace: true,
      state: location.state,
    });
  };

  return (
    <AppShell.Navbar bg="gray.0" px="md" py="lg" className="overflow-hidden">
      <Card bg="white" radius="xxl" p="sm" mt={rem(4)} shadow="sm">
        <ScrollAreaAutosize>
          <Stack>
            <TabsSidebar
              value={currentStep}
              onChange={handleChange}
              tabList={steps}
              tabsTitle={PROTOCOL_REVIEW_TABS}
              renderTabSuffix={(tab) => {
                const tabKey = kebabToSnakeCase(
                  tab,
                ) as PROTOCOL_REVIEW_ROUTE_STEPS;

                return (
                  !!totalCommentCount[tabKey] &&
                  !isCommentLoading && (
                    <Group gap={rem(4)} wrap="nowrap" style={{ flexShrink: 0 }}>
                      <CommentIcon
                        color="#f48e2f"
                        height={16}
                        strokeWidth={0.3}
                      />
                      <Text fz="sm" fw={400} c="orange.7">
                        {totalCommentCount[tabKey]}
                      </Text>
                    </Group>
                  )
                );
              }}
              tabsProps={{
                styles: {
                  tab: {
                    width: '100%',
                    padding: '8px 12px',
                  },
                  tabLabel: {
                    width: '100%',
                    display: 'flex',
                    flexWrap: 'nowrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  },
                },
              }}
            />
            <RoutingSummary />
          </Stack>
        </ScrollAreaAutosize>
      </Card>
    </AppShell.Navbar>
  );
}
