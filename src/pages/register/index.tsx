import Translation from '@components/Translation';
import usePreAuthLayout from '@hooks/usePreAuthLayout';
import { Grid, Text, Title } from '@mantine/core';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import RegisterForm from './registerForm';

function Register() {
  const { setFooterRightContent } = usePreAuthLayout();
  const email = sessionStorage.getItem('IRERP_REGISTER_EMAIL');

  useEffect(() => {
    setFooterRightContent(
      <Translation
        tkey="login.content.footerContent"
        // @ts-expect-error ts(2769)
        components={{
          Link1: (
            <Text
              component={Link}
              td="underline"
              fz="caption_l"
              to="/cms/terms_and_conditions"
            />
          ),
          Link2: (
            <Text
              component={Link}
              fz="caption_l"
              td="underline"
              to="/cms/privacy_policy"
            />
          ),
        }}
      />,
    );
  }, [setFooterRightContent]);

  return (
    <Grid gutter="xl">
      <Grid.Col span={6}>
        <Title order={4}>
          <Translation tkey="register.title" />
        </Title>
        <Text c="dimmed" fz="body_s">
          <Translation
            tkey="register.description"
            options={{ registerEmail: email || '' }}
            // @ts-expect-error ignore
            components={{
              Link: <Text td="underline" component="span" fz="body_s" />,
              li: <li />,
            }}
          />
        </Text>
      </Grid.Col>
      <Grid.Col span={6}>
        <RegisterForm />
      </Grid.Col>
    </Grid>
  );
}

export default Register;
