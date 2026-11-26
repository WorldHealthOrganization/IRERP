import { GET_STARTED_ROUTE, VERIFY_ACCOUNT_ROUTE } from '@/route-names';
import { registerSchema, RegisterUser } from '@/validations/user.validation';
import FormGenerator, { TFieldSet } from '@components/Form';
import Translation from '@components/Translation';
import withForm from '@hocs/withForm';
import { PropsWithForm } from '@hocs/withForm/withForm.types';
import useGlobalState from '@hooks/useGlobalState';
import { Button, rem, Stack, Text } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';

function RegisterForm({ form }: PropsWithForm<RegisterUser>) {
  const email = sessionStorage.getItem('IRERP_REGISTER_EMAIL');
  const { setLogout } = useGlobalState();

  const fieldSets: TFieldSet[] = [
    {
      legend: '',
      fields: [
        {
          id: 'first_name',
          type: 'text',
          span: 12,
          label: 'register.form.label.first_name',
          placeholder: 'register.form.placeholder.first_name',
          required: true,
        },
        {
          id: 'middle_name',
          type: 'text',
          span: 12,
          label: (
            <Translation
              tkey="register.form.label.middle_name"
              // @ts-expect-error ignore
              components={{
                Text: <Text c="dimmed" component="span" size="caption_l" />,
              }}
            />
          ),
          placeholder: 'register.form.placeholder.middle_name',
        },
        {
          id: 'last_name',
          type: 'text',
          span: 12,
          label: 'register.form.label.last_name',
          placeholder: 'register.form.placeholder.last_name',
          required: true,
        },
        {
          id: 'password',
          type: 'password',
          span: 12,
          label: 'register.form.label.password',
          placeholder: 'register.form.placeholder.password',
          autoComplete: 'new-password',
          helperText: form.errors?.password
            ? // @ts-expect-error ignore
              form.errors?.password?.message
            : 'user.validations.password',
          required: true,
        },
        {
          id: 'confirm_password',
          type: 'password',
          span: 12,
          label: 'register.form.label.confirm_password',
          placeholder: 'register.form.placeholder.confirm_password',
          autoComplete: 'new-password',
          required: true,
        },
      ],
    },
  ];

  useEffect(() => {
    setLogout();
  }, []);

  useEffect(() => {
    if (email) {
      form.setFieldValue('email', email);
    }
  }, [email]);

  if (!email) {
    return <Navigate to={GET_STARTED_ROUTE} />;
  }
  return (
    <Stack align="end" gap={rem(0)}>
      <FormGenerator fields={fieldSets} form={form} />
      <Button
        type="submit"
        disabled={
          !form.getValues().first_name ||
          !form.getValues().last_name ||
          !form.getValues().password ||
          !form.getValues().confirm_password
        }
        w={'max-content'}
        rightSection={<IconArrowRight />}
        className="justify-self-end"
      >
        <Translation tkey="register.form.label.submit" />
      </Button>
    </Stack>
  );
}

const RegisterFormWithForm = withForm<RegisterUser>({
  url: '/profiles/',
  mode: 'uncontrolled',
  validationSchema: registerSchema,
  transformData: (data) => {
    const register = {
      ...data,
      first_name: data.first_name?.trim(),
      middle_name: data.middle_name ? data.middle_name.trim() : '',
      last_name: data.last_name?.trim(),
    };
    return register;
  },
  // actionButtonsProps: {
  //   containerProps: {
  //     justify: 'flex-end',
  //   },
  //   submitButtonProps: {
  //     rightSection: <IconArrowRight />,
  //     w: { md: 'max-content' },
  //     disabled: {},
  //   },
  // },
  // submitButton: {
  //   tKey: 'register.form.label.submit',
  // },
  submitButton: { custom: true },
  postSubmissionOptions: {
    onSuccess(res, { navigate }) {
      if ((res?.data?.user as { email: string })?.email) {
        const email = encodeURIComponent(
          (res?.data?.user as { email: string })?.email,
        );
        navigate(`${VERIFY_ACCOUNT_ROUTE}?email=${email}`);
      }
    },
    onError() {},
  },
})({
  Component: RegisterForm,
});

export default RegisterFormWithForm;
