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

import Translation from '@components/Translation';
import useIrc from '@hooks/useIrc';
import useTranslation from '@hooks/useTranslation';
import { IconX } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';

interface membershipPageModalSchema {
  title: string;
  subtitle: string;
  description?: string;
  cancelBtnTitle: string;
}

export const MembershipPageModal = ({
  title,
  subtitle,
  cancelBtnTitle,
}: membershipPageModalSchema) => {
  const navigate = useNavigate();
  const { id } = useParams();

  const ircData = useIrc({ ircId: id as ID, options: { enabled: !!id } });
  const name = ircData.data?.data.name;

  return (
    <Card>
      <Stack gap={rem(24)}>
        <Stack gap={rem(4)}>
          {/* Header section */}
          <Flex justify="space-between">
            <Title size="body_m" fw={500}>
              <Translation tkey={title} options={{ IRC: name }} />
            </Title>
            <ActionIcon
              radius="xxl"
              variant="light"
              c="dimmed"
              size={24}
              onClick={() => modals.close('membershipModal')}
              aria-label="Close modal"
            >
              <IconX size={14} stroke={2} />
            </ActionIcon>
          </Flex>

          {/* subtile and description section */}
          <Stack>
            <Text size="caption_l" c="dimmed">
              {subtitle}
            </Text>
          </Stack>
        </Stack>

        {/* memberpage modal button start */}

        <Button
          onClick={() => {
            navigate('/irc/update/irc-membership');
            modals.close('membershipModal');
          }}
          size="md"
          fs="caption_l"
          fw={400}
          variant="black"
        >
          {cancelBtnTitle}
        </Button>
        {/* memberpage modal button end */}
      </Stack>
    </Card>
  );
};

// Translates inside the modal: the opener runs in a click handler, where
// hooks cannot be called.
function ResignMemberModal() {
  const { t } = useTranslation();
  return (
    <MembershipPageModal
      title={t('resignMemberModal.title')}
      subtitle={t('resignMemberModal.description')}
      cancelBtnTitle={t('resignMemberModal.btn')}
    />
  );
}

export const handleMembershipPageModalOpen = () => {
  modals.open({
    centered: true,
    modalId: 'membershipModal',
    withCloseButton: false,
    children: <ResignMemberModal />,
  });
};
