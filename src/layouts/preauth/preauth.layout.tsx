import { fetchBrandingData } from '@/redux/slices/branding.slice';
import { AppDispatch } from '@/redux/store';
import PreAuthLayoutContextProvider from '@contexts/PreAuthLayoutState';
import RecaptchaProvider from '@contexts/RecaptchaProvider';
import { Box, Container, Stack, useMantineTheme } from '@mantine/core';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Outlet } from 'react-router-dom';
import PreauthFooter from './preauth.footer';

export default function PreAuthLayout() {
  const theme = useMantineTheme();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(fetchBrandingData({ group_name: 'branding' }));
  }, [dispatch]);

  return (
    <PreAuthLayoutContextProvider>
      <RecaptchaProvider>
        <Box bg="gray.1">
          <Stack mih="60.4dvh" align="stretch" justify="center" py="sm">
            <Container
              w="100%"
              style={{ borderRadius: theme.radius.xl }}
              size="lg"
            >
              <Stack
                w="100%"
                p="xl"
                bg="white"
                style={{
                  boxShadow: theme.shadows.md,
                  borderRadius: theme.radius.xl,
                }}
              >
                <Outlet />
                <PreauthFooter />
              </Stack>
            </Container>
          </Stack>
        </Box>
      </RecaptchaProvider>
    </PreAuthLayoutContextProvider>
  );
}
