import { IResponse } from '@/interface/api.interface';
import { IRC } from '@/interface/irc.interface';
import theme from '@/theme';
import Translation from '@components/Translation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import { useUserQuery } from '@hooks/useUserQuery';
import {
  ActionIcon,
  Button,
  Card,
  Flex,
  rem,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { IconX } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import { useNavigate, useParams } from 'react-router-dom';

export const SuccessfulModal = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const userData = useUserQuery();
  const { checkPermission } = useRolePermission({ ircId: id });
  const { settings } = usePlatformSettings();

  const ircDetails = useFetch<'get', IResponse<IRC>>(`/irc/${id}/`, 'get', {
    enabled: checkPermission(['admin', 'secretary_admin'])
      ? !!userData?.data?.data?.my_irc?.id
      : !!id,
  });
  const name = ircDetails.data?.data.name;

  return (
    <Card>
      <Stack gap={rem(24)}>
        <Stack gap={rem(4)}>
          <Flex justify="space-between">
            <Title size="body_m" fw={500}>
              <Translation tkey={'resignSuccessModal.title'} /> {name}.
            </Title>

            <ActionIcon
              variant="default"
              bg={'gray.1'}
              size={'sm'}
              onClick={() => modals.close('successfulModal')}
              radius="full"
              top={rem(-10)}
            >
              <IconX size={16} color="gray" />
            </ActionIcon>
          </Flex>

          <Text size="caption_l" c="dimmed">
            {t('resignSuccessModal.subtitle')}
          </Text>
        </Stack>

        <Text c={theme.colors?.orange?.[7]} size="caption_l">
          {settings?.erc_name
            ? t('resignSuccessModal.info', {
                IRC: settings?.erc_name,
              })
            : t('resignSuccessModal.info', { IRC: 'IRC' })}
        </Text>

        <Button
          onClick={() => {
            modals.close('successfulModal');
            navigate('/auth/dashboard');
          }}
          size="md"
          fs="caption_l"
          fw={400}
          variant="light"
        >
          <Translation tkey={'resignSuccessModal.btn'} />
        </Button>
      </Stack>
    </Card>
  );
};

export const handleSuccessfulModalOpen = () => {
  const modalIdName = 'successfulModal';
  modals.open({
    centered: true,
    modalId: modalIdName,
    withCloseButton: false,
    children: <SuccessfulModal />,
  });
};
