import {
  IProtocolForm,
  ProtocolFormParams,
} from '@/interface/protocol.interface';
import AuthHeader from '@/layouts/auth/Header';
import { ROUTEMAP } from '@/route-names';
import { ActionIcon, Button, rem, Text } from '@mantine/core';
import { UseFormReturnType } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconX } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import protocolFormContext from '../contexts/protocolFormContext';
import useProtocolSubmitter from '../hooks/useProtocolSubmitter';

const { useProtocolFormContext } = protocolFormContext;

const ProtocolFormHeader = () => {
  const { step } = useParams<ProtocolFormParams>();
  const form: UseFormReturnType<IProtocolForm> = useProtocolFormContext();

  const navigate = useNavigate();
  const { formSubmitter } = useProtocolSubmitter();

  return (
    <AuthHeader
      midSection={
        <Text size="lg" fw={600}>
          Submit Protocol
        </Text>
      }
      rightSection={
        <Button
          variant="light"
          onClick={() => {
            if (step) {
              formSubmitter(step)
                .then(() => {
                  form.setSubmitting(false);
                  navigate(ROUTEMAP.AUTH_DASHBOARD);
                })
                .catch((err: Error) => {
                  form.setSubmitting(false);
                  if (import.meta.env.DEV) {
                    console.error(err);
                  }
                  notifications.show({
                    title: 'Submission Failed',
                    message: err?.message,
                    color: 'red',
                  });
                });
            }
          }}
        >
          Save & Exit
        </Button>
      }
      leftSection={
        <ActionIcon
          variant="default"
          bg="white"
          radius="xl"
          h={rem(36)}
          w={rem(36)}
          classNames={{
            root: 'border-[1px_solid_var(--mantine-color-gray-2)]',
          }}
          onClick={() => navigate(ROUTEMAP.AUTH_DASHBOARD)}
        >
          <IconX size={16} color="gray" stroke={2} />
        </ActionIcon>
      }
    />
  );
};

export default ProtocolFormHeader;
