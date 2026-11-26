import {
  setNewPasswordSchema,
  TSetNewPassword,
  TSetNewPasswordResponse,
} from '@/validations/auth.validation';
import useFetch from '@hooks/useFetch';
import { updateAuthTokens } from '@libs/cax';
import {
  Box,
  Button,
  Container,
  Grid,
  Group,
  PasswordInput,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { notifications } from '@mantine/notifications';

const ChangePassword = () => {
  const form = useForm<TSetNewPassword>({
    mode: 'uncontrolled',
    initialValues: {
      old_password: '',
      newPassword: '',
      confirmPassword: '',
    },

    validateInputOnBlur: true,
    validate: zodResolver(setNewPasswordSchema('change')),
  });

  const setNewPassword = useFetch<
    'patch',
    TSetNewPassword,
    TSetNewPasswordResponse
  >('users/update-password/', 'patch', {
    onSuccess: (data) => {
      localStorage.setItem(__APP__.tokenKey, data.data.access);
      localStorage.setItem(__APP__.refreshTokenKey, data.data.refresh);
      updateAuthTokens(data.data.access, data.data.refresh);
      notifications.show({
        color: 'green',
        title: 'Success',
        message: 'Password has been changed successfully!',
      });
    },
    onError: (error) => {
      notifications.show({
        color: 'red',
        title: 'Error',
        message: JSON.stringify(error.error),
      });
    },
  });

  function handleSubmit(values: TSetNewPassword) {
    setNewPassword.mutate({
      old_password: values.old_password,
      password: values.newPassword,
    });
  }

  const theme = useMantineTheme();

  return (
    <Container py={rem(20)} px={rem(45)}>
      <Box mb={rem(20)}>
        <Title order={5} fw={500} c={theme.primaryColor}>
          Change Password
        </Title>
        <Text c="dimmed">
          Please enter your current password to change your password.
        </Text>
      </Box>
      <Stack mb={rem(80)}>
        <Grid mb="lg" align="center" w="75%">
          <Grid.Col span={4}>
            <Text fw={500}>Current Password</Text>
          </Grid.Col>
          <Grid.Col span={8}>
            <PasswordInput
              data-testid="old-password"
              key={form.key('old_password')}
              {...form.getInputProps('old_password')}
            />
          </Grid.Col>
        </Grid>
        <Grid mb="lg" align="center" w="75%">
          <Grid.Col span={4}>
            <Text fw={500}>New Password</Text>
          </Grid.Col>
          <Grid.Col span={8}>
            <PasswordInput
              data-testid="new-password"
              key={form.key('newPassword')}
              {...form.getInputProps('newPassword')}
            />
          </Grid.Col>
        </Grid>
        <Grid mb="lg" align="center" w="75%">
          <Grid.Col span={4}>
            <Text fw={500}>Confirm Password</Text>
          </Grid.Col>
          <Grid.Col span={8}>
            <PasswordInput
              data-testid="confirm-password"
              defaultValue="secret"
              key={form.key('confirmPassword')}
              {...form.getInputProps('confirmPassword')}
            />
          </Grid.Col>
        </Grid>
        <Group align="center" justify="center">
          <Button data-testid="cancel-button" variant="outline" w={rem(170)}>
            Cancel
          </Button>
          <Button
            w={rem(170)}
            data-testid="submit-button"
            type="submit"
            onClick={() => form.onSubmit(handleSubmit)()}
          >
            Update
          </Button>
        </Group>
      </Stack>
    </Container>
  );
};

export default ChangePassword;
