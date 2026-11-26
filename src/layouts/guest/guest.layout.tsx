import RecaptchaProvider from '@contexts/RecaptchaProvider';
import { Box, Container, Flex, rem, Stack } from '@mantine/core';
import { PropsWithChildren } from 'react';
import { Outlet } from 'react-router-dom';
import GuestFooter from './Footer';
import GuestHeader from './Header';

export type TFooterProps = {
  pos: 'fixed' | 'static';
};

export default function GuestLayout({ children }: PropsWithChildren) {
  return (
    <RecaptchaProvider>
      <Flex direction="column" style={{ minHeight: '100dvh' }} bg="gray.0">
        <GuestHeader />
        <Flex
          flex={1}
          align={{ base: 'center', md: 'flex-start' }}
          justify="center"
        >
          <Stack w="100%" px="md">
            {children}
            <Box py={rem(20)}>
              <Container size="xxl" w="100%">
                <Outlet />
              </Container>
            </Box>
          </Stack>
        </Flex>
        <GuestFooter />
      </Flex>
    </RecaptchaProvider>
  );
}
