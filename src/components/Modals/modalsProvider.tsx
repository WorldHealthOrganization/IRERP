import Translation from '@components/Translation';
import useFetch from '@hooks/useFetch';
import useTranslation from '@hooks/useTranslation';
import queryClient from '@libs/queryClient';
import { Button, Stack } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import toastError from '@utils/toastError';
import {
  ModalContext,
  ModalInnerProps,
  ModalWrapper,
} from './components/ModalWrapper';

interface DeleteModalProps extends ModalContext {
  innerProps: ModalInnerProps;
}

export const DeleteModal = ({ context, id, innerProps }: DeleteModalProps) => {
  const { t } = useTranslation();
  const deleteItem = useFetch<'delete', unknown>(
    innerProps.url,
    'delete',

    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [innerProps.url] });

        context.closeModal(id);
        notifications.show({
          color: 'green',
          title: 'Success!',
          message: t(innerProps.successMessage as string),
        });
      },
      onError: (error) => {
        if (error?.error) toastError(error.error);
      },
    },
  );

  return (
    <ModalWrapper
      id={id}
      title={t(innerProps.title as string)}
      desc={innerProps.desc}
      context={context}
    >
      <Stack gap="xs">
        <Button
          onClick={() => deleteItem.mutate({ id: innerProps.id })}
          w="100%"
          bg="red.7"
        >
          <Translation tkey="buttonConfig.deleteBtn" />
        </Button>

        <Button
          variant="outline"
          onClick={() => context.closeModal(id)}
          w="100%"
        >
          <Translation tkey="buttonConfig.cancelBtn" />
        </Button>
      </Stack>
    </ModalWrapper>
  );
};

export default DeleteModal;
