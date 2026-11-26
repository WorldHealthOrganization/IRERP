import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import { Button, Stack, useMantineTheme } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';
import { ReactNode } from 'react';
import {
  ModalContext,
  ModalInnerProps,
  ModalWrapper,
} from './components/ModalWrapper';

interface StatusModalInnerProps extends ModalInnerProps {
  status?: string | boolean;
  deActivateButton: ReactNode;
  activateButton: ReactNode;
  subDesc?: string | ReactNode;
}

interface StatusModalProps extends ModalContext {
  innerProps: StatusModalInnerProps;
}

export const StatusModal = ({ context, id, innerProps }: StatusModalProps) => {
  const theme = useMantineTheme();
  const { t } = useTranslation();
  const changeStatus = useFetch<'patch', unknown>(innerProps.url, 'patch', {
    onSuccess: () => {
      const parts = innerProps.url.split('/').filter(Boolean);
      const basePath = '/' + parts.slice(0, -1).join('/') + '/';
      queryClient.refetchQueries({ queryKey: [basePath] });
      context.closeModal(id);
      notifications.show({
        color: 'green',
        title: 'Success!',
        message: innerProps.successMessage,
      });
    },
    onError: (error) => {
      if (error?.error) toastError(error.error);
    },
  });

  const handleChangeStatus = () => {
    const isString = typeof innerProps.status === 'string';
    const newStatus = isString
      ? innerProps.status === 'active'
        ? 'inactive'
        : 'active'
      : innerProps.status === true
        ? false
        : true;

    changeStatus.mutate(
      isString ? { status: newStatus } : { is_active: newStatus },
    );
  };

  const isDeactivating =
    innerProps.status === 'active' || innerProps.status === true;

  return (
    <ModalWrapper
      id={id}
      title={innerProps.title}
      desc={innerProps.desc}
      context={context}
      subDesc={innerProps.subDesc}
    >
      <Stack gap="xs">
        <Button
          w="100%"
          bg={isDeactivating ? 'red.1' : 'green.1'}
          c={isDeactivating ? 'red.7' : 'green.7'}
          onClick={handleChangeStatus}
        >
          {typeof innerProps.status === 'string'
            ? innerProps.status === 'active'
              ? 'Deactivate Institution'
              : 'Activate Institution'
            : innerProps.status === true
              ? `Deactivate ${t(innerProps.deActivateButton as string)}`
              : `Activate  ${t(innerProps.activateButton as string)}`}
        </Button>

        <Button
          variant="outline"
          onClick={() => context.closeModal(id)}
          w="100%"
          style={{ borderColor: theme.colors.gray[2] }}
        >
          <Translation tkey="buttonConfig.cancelBtn" />
        </Button>
      </Stack>
    </ModalWrapper>
  );
};

export default StatusModal;
