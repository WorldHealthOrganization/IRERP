import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Alert,
  Button,
  Divider,
  Flex,
  Group,
  Stack,
  Text,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import toastError from '@utils/toastError';
import { ReactNode } from 'react';
import MemberProfileBlock from './memberProfileBlock';

export type MemberConfirmCtx = { isAccountUser: boolean };

export type MemberConfirmAlert = {
  color: string;
  icon: ReactNode;
  text: string;
};

export type MemberConfirmModalProps = {
  fullname: string;
  caption?: string;
  avatarSrc?: string | null;
  isAccountUser?: boolean;
  title: string;
  description: string | ((ctx: MemberConfirmCtx) => string);
  alert?:
    | MemberConfirmAlert
    | ((ctx: MemberConfirmCtx) => MemberConfirmAlert | null)
    | null;
  confirmLabel: string | ((ctx: MemberConfirmCtx) => string);
  cancelLabel?: string;
  confirmColor?: string;
  method: 'post' | 'patch' | 'delete';
  url: string;
  successMessage: string;
  buildPayload: (ctx: MemberConfirmCtx) => Record<string, unknown>;
  closeModalIds: string[];
  modalId: string;
};

export default function MemberConfirmModal(props: MemberConfirmModalProps) {
  const {
    fullname,
    caption,
    avatarSrc,
    isAccountUser = false,
    title,
    description,
    alert,
    confirmLabel,
    cancelLabel = 'Cancel',
    confirmColor = 'green.7',
    method,
    url,
    successMessage,
    buildPayload,
    closeModalIds,
    modalId,
  } = props;

  const ctx: MemberConfirmCtx = { isAccountUser };

  const action = useFetch<'post' | 'patch' | 'delete', Record<string, unknown>>(
    url,
    method,
    {
      onSuccess() {
        queryClient.refetchQueries({ queryKey: ['irc/assistant-members/'] });
        closeModalIds.forEach((id) => modals.close(id));
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: successMessage,
        });
      },
      onError(error) {
        if (error?.error) toastError(error.error);
      },
    },
  );

  const handleConfirm = () => {
    action.mutate(buildPayload(ctx));
  };

  const resolvedDescription =
    typeof description === 'function' ? description(ctx) : description;
  const resolvedAlert = typeof alert === 'function' ? alert(ctx) : alert;
  const resolvedConfirmLabel =
    typeof confirmLabel === 'function' ? confirmLabel(ctx) : confirmLabel;

  return (
    <Stack gap="lg">
      <Flex align="flex-start" justify="space-between">
        <Text fz="body_m" fw={500} c="gray.12">
          {title}
        </Text>
        <ActionIcon
          radius="xxl"
          variant="light"
          c="dimmed"
          size={24}
          onClick={() => modals.close(modalId)}
        >
          <IconX size={14} stroke={2} />
        </ActionIcon>
      </Flex>

      <MemberProfileBlock
        fullname={fullname}
        caption={caption}
        avatarSrc={avatarSrc}
      />

      <Text fz="body_s" c="dimmed">
        {resolvedDescription}
      </Text>

      {resolvedAlert && (
        <Alert
          color={resolvedAlert.color}
          variant="light"
          icon={resolvedAlert.icon}
          p="sm"
        >
          <Text fz="body_s">{resolvedAlert.text}</Text>
        </Alert>
      )}

      <Divider />

      <Group justify="flex-end">
        <Button
          variant="light"
          fz="caption_l"
          size="sm"
          onClick={() => modals.close(modalId)}
        >
          {cancelLabel}
        </Button>
        <Button
          size="sm"
          type="submit"
          fz="caption_l"
          bg={confirmColor}
          loading={action.isPending}
          onClick={handleConfirm}
        >
          {resolvedConfirmLabel}
        </Button>
      </Group>
    </Stack>
  );
}

export function openMemberConfirmModal(props: MemberConfirmModalProps) {
  modals.open({
    centered: true,
    size: 'lg',
    modalId: props.modalId,
    withCloseButton: false,
    children: <MemberConfirmModal {...props} />,
  });
}
