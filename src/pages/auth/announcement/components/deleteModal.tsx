import theme from '@/theme';
import Translation from '@components/Translation';
import { Button, Card, rem, Stack, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';

type DeleteAnnouncementModalProps = {
  onConfirm: () => void;
};

export const DeleteAnnouncementModal = ({
  onConfirm,
}: DeleteAnnouncementModalProps) => {
  return (
    <Card>
      <Stack gap={rem(24)}>
        <Stack gap={rem(4)}>
          <Stack gap={rem(8)}>
            <Title fz="body_m" fw={500}>
              <Translation tkey="announcement.announcementDelete.title" />
            </Title>
            <Text c="dimmed" fz="sm">
              <Translation tkey="announcement.announcementDelete.descritpion" />
            </Text>

            <Button
              color={theme.colors?.red?.[7]}
              size="md"
              fz="caption_l"
              fw={400}
              type="submit"
              onClick={onConfirm}
            >
              <Translation tkey="announcement.announcementDelete.deleteBtn" />
            </Button>
            <Button
              onClick={() => modals.close('deleteAnnouncementModal')}
              variant="default"
              size="md"
              fz="caption_l"
              fw={400}
            >
              <Translation tkey="announcement.announcementDelete.cancelBtn" />
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
};
