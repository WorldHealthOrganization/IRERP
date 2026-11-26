import currencyCodes from '@/data/currencyCodes.json' assert { type: 'json' };
import { LandingPage } from '@/validations/landingPage.validation';
import { useAppBrandingData } from '@hooks/useAppBrandingData';
import {
  ActionIcon,
  Box,
  Container,
  Group,
  Image,
  Paper,
  rem,
  SimpleGrid,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import {
  IconDeviceDesktopAnalytics,
  IconFileCode,
  IconPhotoShield,
  IconTarget,
  IconTargetOff,
} from '@tabler/icons-react';
interface ObjectiveProps {
  objectivesData: LandingPage[];
}
const Objective: React.FC<ObjectiveProps> = ({ objectivesData }) => {
  const { brandingData } = useAppBrandingData();

  const _getCountryNameFromCode = (code: string) => {
    const match = currencyCodes.find(
      (item) => item.country_code.toLowerCase() === code?.toLowerCase(),
    );
    return match?.country || code;
  };
  const dummyData = [
    {
      title: 'Centralized Digital Platform',
      description:
        'A unified digital space for researchers, IRCs, and ERBs to submit, track, review, and approve research protocols seamlessly.',
      icon: IconDeviceDesktopAnalytics,
    },
    {
      title: ' Streamlined & Efficient Ethical Review Workflow',
      description:
        'Automated processes that reduce manual workload, eliminate delays, and ensure timely, transparent decision-making throughout the review cycle.',

      icon: IconFileCode,
    },
    {
      title: 'Robust Security, Privacy & Regulatory Compliance',
      description:
        'End-to-end data protection, controlled access, audit trails, and compliance with national and international research ethics and data governance standards.',
      icon: IconPhotoShield,
    },
    {
      title: 'Scalable, Accessible & Localized for Nepal',
      description:
        'A platform optimized to grow with increasing users and submissions, fully adapted to Nepali context, language, institutional needs, and long-term sustainability.',
      icon: IconTargetOff,
    },
  ];
  const theme = useMantineTheme();
  return (
    <Box bg="gray.0">
      <Container size="xxl" py={rem(0)}>
        <Stack gap={rem(5)} align="center" mb={rem(40)}>
          <Title ta="center" order={4} fw={500}>
            Key Objectives Of {brandingData?.portal_name}
          </Title>
        </Stack>
        <SimpleGrid cols={{ sm: 2 }}>
          {Array.isArray(objectivesData) && objectivesData.length > 0
            ? objectivesData?.map((item, i) => (
                <Paper
                  key={i}
                  withBorder
                  radius={theme.radius.xl}
                  pt={rem(30)}
                  pl={rem(30)}
                >
                  <Stack justify="space-between" h="100%" gap={rem(35)}>
                    <Stack gap={rem(10)} maw={rem(420)}>
                      <IconTarget size={30} />
                      <Title order={6}>{item.title}</Title>
                      <Text c="dimmed" fz="body_s">
                        {item.description}
                      </Text>
                    </Stack>

                    <Box
                      style={{
                        borderRadius: '8px 0 0 8px',

                        boxShadow: '0 0 1px gray',
                      }}
                    >
                      <Image
                        src={
                          Array.isArray(item?.image_url) &&
                          item?.image_url?.[0]?.file
                        }
                        fit="cover"
                        mah={250}
                      />
                    </Box>
                  </Stack>
                </Paper>
              ))
            : dummyData?.map((item, i) => {
                const Icon = item.icon;
                return (
                  <Paper
                    withBorder
                    radius="md"
                    key={i}
                    py="md"
                    px="md"
                    className="hover:bg-slate-100 transistion ease-in-out "
                  >
                    <Stack justify="space-between" h="100%" gap={rem(35)}>
                      <Stack gap={rem(10)}>
                        <Group gap="xs">
                          <ActionIcon variant="subtle" w={50} h={50}>
                            <Icon size={42} />
                          </ActionIcon>

                          <Title order={6}>{item?.title}</Title>
                        </Group>

                        <Text c="dimmed" fz="body_s">
                          {item?.description}
                        </Text>
                      </Stack>
                    </Stack>
                  </Paper>
                );
              })}
        </SimpleGrid>
      </Container>
    </Box>
  );
};

export default Objective;
