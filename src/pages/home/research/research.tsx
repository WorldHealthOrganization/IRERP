import { LandingPage } from '@/validations/landingPage.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import useFetch from '@hooks/useFetch';
import {
  Box,
  Container,
  Paper,
  rem,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { useNavigate } from 'react-router-dom';
interface researchData {
  data?: {
    number_of_ircs: number;
    number_of_protocols: number;
    clinical_trial: number;
  };
}
interface ResearchDataProps {
  // "Supported research endeavours" items from the CMS
  researchData: LandingPage[];
}
const Research: React.FC<ResearchDataProps> = ({ researchData }) => {
  const { settings } = usePlatformSettings();
  const navigate = useNavigate();
  const ircData = useFetch<'get', researchData>(
    'irc/homepage-stats',
    'get',
    { noAuth: true },
    'limit=1&status=active',
  );
  const dummyResearch = [
    {
      numerology: ircData?.data?.data?.number_of_ircs ?? '0',
      title: `Number of ${settings?.erc_name}s`,
      description:
        'A growing network of Institutional Review Boards (IRBs) supporting ethical research processes across the nation.',
      link: '/explore-registries/irc-registry',
    },
    {
      numerology: ircData?.data?.data?.number_of_protocols ?? '0',
      title: 'Approved Research',
      description:
        'Fostering groundbreaking research by providing a transparent and efficient approval process.',
      link: '/research-registry',
    },
    {
      numerology: ircData?.data?.data?.clinical_trial ?? '0',
      title: 'Clinical Trial',
      description:
        'Enhancing innovation and healthcare advancements through structured clinical trials.',
      link: '/research-registry?is_clinical_trial=true',
    },
  ];

  return (
    <Box bg="gray.0" py={{ base: rem(40), sm: rem(60), md: rem(70) }}>
      <Container size="xxl">
        <Stack justify="center" align="center">
          <Paper withBorder radius="md" p={rem(30)}>
            <SimpleGrid cols={{ sm: 2, md: 3 }} w="100%">
              {Array.isArray(researchData) && researchData.length > 0
                ? researchData?.map((data) => (
                    <Stack key={data.id} gap={rem(12)} px="lg">
                      <Title order={4} ta="center">
                        {data?.numerology}
                      </Title>
                      <Text ta="center" fz="body_m" fw={500}>
                        {data?.title}
                      </Text>
                      <Text c="dimmed" ta="center" fz="body_s">
                        {data?.description}
                      </Text>
                    </Stack>
                  ))
                : dummyResearch?.map((data, i) => (
                    <Stack gap={rem(12)} px="lg" key={i}>
                      <Title order={4} ta="center">
                        {data?.numerology}
                      </Title>
                      <Text
                        ta="center"
                        fz="body_m"
                        fw={500}
                        onClick={() => navigate(data?.link)}
                        style={{
                          cursor: 'pointer',
                        }}
                      >
                        {data?.title}
                      </Text>
                      <Text c="dimmed" ta="center" fz="body_s">
                        {data?.description}
                      </Text>
                    </Stack>
                  ))}
            </SimpleGrid>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
};

export default Research;
