import useTranslation from '@/hooks/useTranslation';
import { Alert, Box } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';

const ReviewSummaryPlaceholder = () => {
  const { t } = useTranslation();

  return (
    <Box p="md">
      <Alert
        variant="light"
        color="blue"
        title={t('protocolReview.reviewSummary.placeholder.title', {
          defaultValue: 'Action Required',
        })}
        icon={<IconAlertCircle size="1.1rem" />}
      >
        {t('protocolReview.reviewSummary.placeholder.description', {
          defaultValue:
            'The protocol review type has not been assigned yet. Please wait for the Admin Secretary to set the review type.',
        })}
      </Alert>
    </Box>
  );
};

export default ReviewSummaryPlaceholder;
