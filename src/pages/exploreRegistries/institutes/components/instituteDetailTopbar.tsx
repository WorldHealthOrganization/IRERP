import useTranslation from '@hooks/useTranslation';
import { Button, rem } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';

export interface InstituteDetailTopbarProps {
  onBack: () => void;
}

const InstituteDetailTopbar = ({ onBack }: InstituteDetailTopbarProps) => {
  const { t } = useTranslation();
  return (
    <Button
      variant="subtle"
      size="sm"
      color="gray"
      leftSection={<IconArrowLeft size={16} />}
      onClick={onBack}
      px="xs"
      mb={rem(16)}
    >
      {t('exploreRegistry.institute.detail.back')}
    </Button>
  );
};

export default InstituteDetailTopbar;
