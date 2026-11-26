import AuthHeader from '@/layouts/auth/Header';
import Translation from '@components/Translation';
import {
  ActionIcon,
  Button,
  Flex,
  Group,
  rem,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { useIsMutating } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

interface FormHeaderProps {
  discard: () => void;
}

const FormHeader = ({ discard }: FormHeaderProps) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useMantineTheme();

  const isMutatingAnnouncement = useIsMutating({
    mutationKey: ['/announcements/'],
  });

  return (
    <AuthHeader
      midSection={
        <Group align="center" justify="flex-end" w={rem(600)}>
          <Text fz="body_m" fw={600}>
            <Translation tkey="announcement.addAnnouncement.headerText" />
          </Text>
        </Group>
      }
      leftSection={
        <ActionIcon
          variant="light"
          bg={'gray.1'}
          size={rem(32)}
          radius={'xl'}
          onClick={() => navigate('/auth/news-announcements')}
        >
          <IconX size={16} color="gray" />
        </ActionIcon>
      }
      rightSection={
        <Flex gap={rem(8)}>
          {id && (
            <Button
              fz="caption_l"
              onClick={() => discard()}
              size="md"
              variant="light"
              radius={theme.radius.xl}
            >
              <Translation tkey="announcement.addAnnouncement.discardBtn" />
            </Button>
          )}

          <Button
            size="md"
            type="submit"
            loading={isMutatingAnnouncement > 0}
            fz="caption_l"
            radius={theme.radius.xl}
          >
            {id ? (
              'Save Changes'
            ) : (
              <Translation tkey="announcement.addAnnouncement.publishBtn" />
            )}
          </Button>
        </Flex>
      }
    />
  );
};

export default FormHeader;
