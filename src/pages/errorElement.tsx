import GuestLayout from '@/layouts/guest/guest.layout';
import { Button, Center, Container, Stack, Text, Title } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { useNavigate, useRouteError } from 'react-router-dom';
interface IErrorElement {
  isNotFound?: boolean;
}
export default function ErrorElement({ isNotFound = false }: IErrorElement) {
  const navigate = useNavigate();
  const error = useRouteError();
  if (isNotFound) {
    return (
      <Center h={600}>
        <Container>
          {/* <Image src={NotFoundSvg} /> */}
          <Stack
            display="flex"
            mx="auto"
            justify="center"
            align="center"
            w="50%"
          >
            <center>
              <Title c="red.6" ta="center" size="7rem" order={3}>
                404
              </Title>
              <Title order={4}>OOOPS ! PAGE NOT FOUND</Title>
              <Text c="dimmed" fz="body_m" pt="5px">
                Page you are trying to open does not exist. You may have
                mistyped the address, or the page has been moved to another URL.
                If you think this is an error contact support.
              </Text>

              <Button
                size="md"
                fz="body_m"
                mt="xl"
                rightSection={<IconArrowRight size={14} />}
                onClick={() => navigate('/')}
              >
                Get back to home page
              </Button>
            </center>
          </Stack>
          {/* <Image src={NotFoundSvg} /> */}
        </Container>
      </Center>
    );
  }
  return (
    <GuestLayout>
      <Container py="xl">
        <Text size="xl" fw="bold" c="red">
          Something went wrong
        </Text>
        {import.meta.env.DEV && <Text>{JSON.stringify(error)}</Text>}
      </Container>
    </GuestLayout>
  );
}
