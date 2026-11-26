import { BRANDING, IBrandingPartner } from '@/configs/branding.config';
import Translation from '@components/Translation';
import { useAppBrandingData } from '@hooks/useAppBrandingData';
import {
  ActionIcon,
  Box,
  Container,
  Flex,
  Grid,
  Group,
  Image,
  Paper,
  rem,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { IconArrowUp } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

const linkClass =
  'block w-fit text-blue-100/80 hover:text-white transition-colors duration-150 py-0.5 no-underline text-xs opacity-90 hover:opacity-100';

interface PartnerLogoProps {
  tkey: string;
  partner: IBrandingPartner;
  testId: string;
}

function PartnerLogo({ tkey, partner, testId }: PartnerLogoProps) {
  if (!partner.logo) return null;
  return (
    <Flex
      direction="column"
      gap={rem(6)}
      align={{ base: 'flex-start', sm: 'flex-end' }}
      data-testid={testId}
    >
      <Text
        fz="caption_s"
        fw={600}
        c="white"
        tt="uppercase"
        className="tracking-wider text-xs"
      >
        <Translation tkey={tkey} />
      </Text>
      <Paper
        p="xs"
        bg="white"
        radius="sm"
        w="fit-content"
        className="shadow-xs border border-white/20"
      >
        <Image
          src={partner.logo}
          alt={partner.name ?? ''}
          h={28}
          maw={90}
          w="auto"
          fit="contain"
        />
      </Paper>
    </Flex>
  );
}

export default function GuestFooter() {
  const { brandingData } = useAppBrandingData();
  const year = new Date().getFullYear();
  const organization = brandingData?.nhrc_name || 'NHRC';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quickLinks = [
    ...(BRANDING.aboutUrl
      ? [
          {
            label: (
              <Translation
                tkey="footer.aboutNhrc"
                options={{ nhrcName: organization }}
              />
            ),
            link: BRANDING.aboutUrl,
            external: true,
          },
        ]
      : []),
    {
      label: <Translation tkey="footer.registries" />,
      link: '/explore-registries/irc-registry',
    },
  ];

  const termsPrivacy = [
    {
      label: <Translation tkey="footer.termsOfService" />,
      link: '/cms/terms_and_conditions',
    },
    {
      label: <Translation tkey="footer.privacyPolicy" />,
      link: '/cms/privacy_policy',
    },
  ];

  const renderLinks = (
    links: { label: ReactNode; link: string; external?: boolean }[],
  ) =>
    links.map((link, index) =>
      link.external ? (
        <Text
          key={index}
          component="a"
          href={link.link}
          target="_blank"
          rel="noopener noreferrer"
          fz="caption_l"
          fw={400}
          className={linkClass}
        >
          {link.label}
        </Text>
      ) : (
        <Text
          key={index}
          component={Link}
          to={link.link}
          fz="caption_l"
          fw={400}
          className={linkClass}
        >
          {link.label}
        </Text>
      ),
    );

  return (
    <Box bg="blue.13" className="border-t border-blue-900/30">
      <Container size="xxl" py={{ base: rem(32), sm: rem(40) }}>
        <Grid
          gutter={{ base: rem(24), sm: rem(32), lg: rem(40) }}
          align="flex-start"
        >
          {/* Brand & Portal Info Column */}
          <Grid.Col span={{ base: 12, sm: 6, md: 6 }}>
            <Stack gap={rem(12)}>
              {(brandingData?.logo_first || brandingData?.logo_second) && (
                <Group gap={rem(10)} align="center">
                  {brandingData?.logo_first && (
                    <Image
                      src={brandingData.logo_first}
                      alt="App first logo"
                      h={{ base: rem(32), sm: rem(38) }}
                      w="auto"
                      fit="contain"
                    />
                  )}
                  {brandingData?.logo_second && (
                    <Image
                      src={brandingData.logo_second}
                      alt="App second logo"
                      h={{ base: rem(32), sm: rem(38) }}
                      w="auto"
                      fit="contain"
                    />
                  )}
                </Group>
              )}

              <Stack gap={rem(2)}>
                <Text
                  fz="lg"
                  fw={700}
                  c="white"
                  lh={1.2}
                  className="tracking-tight"
                >
                  {brandingData?.portal_name}
                </Text>
                <Text
                  fz="caption_m"
                  fs="italic"
                  c="blue.1"
                  className="opacity-90"
                >
                  <Translation tkey="footer.tagline" />
                </Text>
              </Stack>

              {brandingData?.platform_description ? (
                <Text
                  fz="caption_l"
                  c="blue.0"
                  className="opacity-85 leading-relaxed max-w-xl"
                  dangerouslySetInnerHTML={{
                    __html: brandingData.platform_description,
                  }}
                />
              ) : (
                <Text
                  fz="caption_l"
                  c="blue.0"
                  className="opacity-85 leading-relaxed max-w-xl"
                >
                  <Translation tkey="footer.description" />
                </Text>
              )}
            </Stack>
          </Grid.Col>

          {/* Quick Links Column */}
          <Grid.Col span={{ base: 6, sm: 3, md: 2 }}>
            <Stack gap={rem(10)}>
              <div>
                <Text
                  fz="caption_s"
                  fw={600}
                  c="white"
                  tt="uppercase"
                  className="tracking-wider text-xs"
                >
                  <Translation tkey="footer.quickLinks" />
                </Text>
                <div className="h-[2px] w-5 bg-blue-400/60 rounded-full mt-1.5" />
              </div>
              <Stack gap={rem(4)}>{renderLinks(quickLinks)}</Stack>
            </Stack>
          </Grid.Col>

          {/* Terms & Privacy Column */}
          <Grid.Col span={{ base: 6, sm: 3, md: 2 }}>
            <Stack gap={rem(10)}>
              <div>
                <Text
                  fz="caption_s"
                  fw={600}
                  c="white"
                  tt="uppercase"
                  className="tracking-wider text-xs"
                >
                  <Translation tkey="footer.termsPrivacy" />
                </Text>
                <div className="h-[2px] w-5 bg-blue-400/60 rounded-full mt-1.5" />
              </div>
              <Stack gap={rem(4)}>{renderLinks(termsPrivacy)}</Stack>
            </Stack>
          </Grid.Col>

          {/* Partners & Stakeholders Column */}
          <Grid.Col span={{ base: 12, sm: 6, md: 2 }}>
            <Flex
              direction="column"
              gap={rem(16)}
              align={{ base: 'flex-start', sm: 'flex-end' }}
            >
              <PartnerLogo
                tkey="footer.supportedBy"
                partner={BRANDING.supportedBy}
                testId="footer-supported-by"
              />
              <PartnerLogo
                tkey="footer.developedBy"
                partner={BRANDING.developedBy}
                testId="footer-developed-by"
              />
            </Flex>
          </Grid.Col>
        </Grid>
      </Container>

      {/* Copyright Bar */}
      <Box bg="blue.12" className="border-t border-white/10">
        <Container size="xxl">
          <Flex
            justify="space-between"
            align="center"
            direction={{ base: 'column', sm: 'row' }}
            gap="xs"
            py={rem(14)}
          >
            <Text
              c="blue.1"
              size="xs"
              ta={{ base: 'center', sm: 'left' }}
              className="opacity-90"
            >
              <Translation
                tkey="footer.rightsReserved"
                options={{ organization, year }}
              />
            </Text>

            <Group gap="xs" align="center">
              <Text
                size="xs"
                c="blue.2"
                className="opacity-75 hidden sm:inline"
              >
                Back to top
              </Text>
              <Tooltip label="Scroll to top" position="top" withArrow>
                <ActionIcon
                  variant="filled"
                  color="blue.10"
                  radius="xl"
                  size="md"
                  onClick={scrollToTop}
                  className="hover:bg-blue-800 transition-colors shadow-xs"
                  aria-label="Scroll to top"
                >
                  <IconArrowUp size={15} color="white" />
                </ActionIcon>
              </Tooltip>
            </Group>
          </Flex>
        </Container>
      </Box>
    </Box>
  );
}
