import { AUTH_REVIEWERS_ROUTE } from '@/route-names';
import NoData from '@components/Table/NoData';
import { useUserQuery } from '@hooks/useUserQuery';
import {
  Badge,
  Box,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react';
import { formatDate } from '@utils/date.utils';
import { createRoutePath } from '@utils/route.utils';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BankDetailsView, {
  useBankDetails,
} from '@pages/auth/users/profile/bankDetails';
import ReviewerPayablesSection from '@pages/auth/reviewerPayments/components/ReviewerPayablesSection';
import useReviewerPaymentScope from '@pages/auth/reviewerPayments/hooks/useReviewerPaymentScope';
import PaymentMessageDrawer from '@pages/auth/conversations/PaymentMessageDrawer';
import useReviewerScope from '../hooks/useReviewerScope';
import useReviewerTotals from '../hooks/useReviewerTotals';
import { REVIEW_BUCKETS, reviewerProtocolsPath } from '../reviewers.constants';

export default function ReviewerDetail() {
  const { reviewerId = '' } = useParams<{ reviewerId: string }>();
  const navigate = useNavigate();
  const {
    canView,
    isLoading: isScopeLoading,
    isReady,
    ircId,
  } = useReviewerScope();

  const isValidReviewer = /^\d+$/.test(reviewerId);
  const enabled = isReady && isValidReviewer;

  // Bank details: secretary / secretary admin / account users of the
  // reviewer's IRC. Super admins and IRC admins can open this page but
  // can_view_bank_details is false (or the API 403s), so the section is hidden.
  const currentUser = useUserQuery();
  const mayViewBankDetails =
    enabled && !!currentUser?.data?.data?.can_view_bank_details;
  const bankDetails = useBankDetails(reviewerId, mayViewBankDetails);
  // Payments: IRC account users and secretary / secretary admin
  const payments = useReviewerPaymentScope(false);
  const showBankDetails = mayViewBankDetails && !bankDetails.isError;

  const { summary, summaryRows, reviewer, totals, lastAssignedDate } =
    useReviewerTotals(reviewerId, ircId, enabled);

  const goBack = () =>
    navigate(
      createRoutePath({}, AUTH_REVIEWERS_ROUTE, ircId ? `irc=${ircId}` : ''),
    );

  if (isScopeLoading) {
    return (
      <Center h={300}>
        <Loader />
      </Center>
    );
  }

  if (!canView || !isValidReviewer) {
    return (
      <Center h={300}>
        <NoData
          notFoundMessage={
            !canView
              ? 'You do not have access to the reviewer list.'
              : 'Reviewer not found.'
          }
        />
      </Center>
    );
  }

  return (
    <Container
      size="xxxl"
      p={{ base: 'sm', sm: 'md' }}
      bg="white"
      w="100%"
      style={{
        borderRadius: 'var(--mantine-radius-md)',
      }}
      data-testid="reviewer-detail-page"
    >
      <Stack gap="md">
        <Group justify="space-between" align="flex-start">
          <Box>
            {summary.isLoading ? (
              <Stack gap={6}>
                <Skeleton h={22} w={220} />
                <Skeleton h={16} w={280} />
              </Stack>
            ) : (
              <>
                <Group gap="xs">
                  <Title order={5} c="black">
                    {reviewer?.name || 'Reviewer'}
                  </Title>
                  {summaryRows.length === 1 && (
                    <Badge
                      size="sm"
                      variant="light"
                      tt="none"
                      {...(reviewer?.is_irc_member
                        ? { c: 'blue.9', bg: 'blue.1' }
                        : { c: 'orange.9', bg: 'orange.1' })}
                    >
                      {reviewer?.is_irc_member ? 'IRC Member' : 'External'}
                    </Badge>
                  )}
                </Group>
                <Text fz="caption_l" c="dimmed">
                  {reviewer?.email || '-'}
                </Text>
                {summaryRows.length > 0 && (
                  <Text fz="caption_m" c="dimmed">
                    {summaryRows.map((row) => row.irc_name).join(', ')}
                  </Text>
                )}
              </>
            )}
          </Box>
          <Group gap="xs">
            {enabled && payments.canView && payments.ircId && (
              <PaymentMessageDrawer
                kind="reviewer_payment"
                ircId={payments.ircId}
                reviewerId={reviewerId}
                title={reviewer?.name || 'Reviewer'}
                canPay={payments.canPay}
                missingBankDetails={
                  bankDetails.isSuccess && !bankDetails.data?.data
                }
              />
            )}
            <Button
              leftSection={<IconArrowLeft size={18} />}
              variant="outline"
              size="xs"
              radius="md"
              onClick={goBack}
            >
              Back to Reviewers
            </Button>
          </Group>
        </Group>

        {/* Assigned protocols: each card opens the list page for its bucket */}
        <SimpleGrid
          cols={{ base: 2, sm: 3, md: 5 }}
          spacing="md"
          data-testid="reviewer-assignment-cards"
        >
          {REVIEW_BUCKETS.map((bucket) => {
            const isAll = !bucket.value;
            return (
              <UnstyledButton
                key={bucket.label}
                component={Link}
                to={reviewerProtocolsPath(reviewerId, ircId, bucket.value)}
                data-testid={`reviewer-stat-${bucket.value || 'all'}`}
                aria-label={
                  isAll
                    ? 'View all assigned protocols'
                    : `View ${bucket.label} protocols`
                }
              >
                <Paper
                  p="md"
                  radius="md"
                  withBorder
                  h="100%"
                  bg={isAll ? 'blue.0' : undefined}
                  style={
                    isAll
                      ? { borderColor: 'var(--mantine-color-blue-3)' }
                      : undefined
                  }
                >
                  <Text fw={700} size="xl" c="black">
                    {summary.isLoading ? '-' : totals[bucket.countKey]}
                  </Text>
                  <Text c="dimmed" size="sm">
                    {bucket.label}
                  </Text>
                  <Group gap={4} mt={6} c={isAll ? 'blue.7' : 'dimmed'}>
                    <Text fz="caption_m" fw={isAll ? 600 : 400}>
                      {isAll ? 'View all assigned protocols' : 'View'}
                    </Text>
                    <IconArrowRight size={14} />
                  </Group>
                </Paper>
              </UnstyledButton>
            );
          })}
        </SimpleGrid>
        <Text fz="caption_m" c="dimmed">
          Last assigned: {formatDate(lastAssignedDate) || '-'}
        </Text>

        {showBankDetails && (
          <Box data-testid="reviewer-bank-details">
            <BankDetailsView profileId={reviewerId} />
          </Box>
        )}

        {enabled && payments.canView && payments.ircId && (
          <ReviewerPayablesSection
            ircId={payments.ircId}
            reviewerId={reviewerId}
            canPay={payments.canPay}
          />
        )}
      </Stack>
    </Container>
  );
}
