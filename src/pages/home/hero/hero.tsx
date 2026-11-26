import landingPageImg1 from '@/assets/landingPage/banner/landingPageImg1.png';
import landingPageImg2 from '@/assets/landingPage/banner/landingPageImg2.jpg';
import landingPageImg3 from '@/assets/landingPage/banner/landingPageImg3.png';
import landingPageImg4 from '@/assets/landingPage/banner/landingPageImg4.jpg';
import landingPageImg5 from '@/assets/landingPage/banner/landingPageimg5.jpg';
import { LandingPage } from '@/validations/landingPage.validation';
import { Carousel } from '@mantine/carousel';
import {
  BackgroundImage,
  Button,
  Container,
  Group,
  Paper,
  rem,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useNavigate } from 'react-router-dom';
interface HomeProps {
  bannerData: LandingPage;
}
const Hero = ({ bannerData }: HomeProps) => {
  const navigate = useNavigate();
  const isSm = useMediaQuery('(min-width: 764px)');
  const landingPageImages = [
    {
      id: 1,
      src: landingPageImg1,
      desc: 'Enabling Ethical, Transparent & Efficient Research Review in Nepal',
      subDesc:
        'An integrated platform for protocol submission, evaluation, and ethical approval.',
    },
    {
      id: 2,
      src: landingPageImg2,
      desc: 'Digital transformation in research',
      subDesc:
        'An integrated platform for protocol submission, evaluation, and ethical approval.',
    },
    {
      id: 3,
      src: landingPageImg3,
      desc: 'Digital transformation in research',
      subDesc:
        'An integrated platform for protocol submission, evaluation, and ethical approval.',
    },
    {
      id: 4,
      src: landingPageImg4,
      desc: 'Digital transformation in research',
      subDesc:
        'An integrated platform for protocol submission, evaluation, and ethical approval.',
    },
    {
      id: 5,
      src: landingPageImg5,
      desc: 'Digital transformation in research',
      subDesc:
        'An integrated platform for protocol submission, evaluation, and ethical approval.',
    },
  ];

  const theme = useMantineTheme();
  return (
    <Container size="lg" py={rem(40)}>
      <Stack>
        <Carousel withIndicators controlSize={40}>
          {landingPageImages?.map((image) => (
            <Carousel.Slide key={image.id}>
              <BackgroundImage
                src={image.src}
                h={{ base: 300, sm: 400, md: 500 }}
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                }}
              >
                <Paper
                  bg="gray.1"
                  p={{ base: 'xs', sm: 'sm', md: 'md' }}
                  opacity={0.7}
                  w="100%"
                  radius={0}
                  style={{
                    borderTopLeftRadius: theme.radius.md,
                    borderTopRightRadius: theme.radius.md,
                  }}
                >
                  <Title order={isSm ? 5 : 6} fw={600}>
                    {image?.desc}
                  </Title>
                  <Text fz={{ base: 'sm', sm: 'md' }}>{image?.subDesc}</Text>
                </Paper>
              </BackgroundImage>
            </Carousel.Slide>
          ))}
        </Carousel>
        <Stack>
          <Group>
            <Text fz="body_l" c="dimmed">
              <Text>
                {' '}
                <Text component="span" c="blue" fz="body_l" fw={500}>
                  The Integrated Research Ethics Review Platform
                </Text>{' '}
                is a centralized digital system designed to streamline,
                standardize, and digitize how research protocols are submitted,
                reviewed, and approved. It supports review committees, clinical
                trials, and multi-site studies by ensuring efficient workflows,
                transparent processes, and strong ethical compliance.
              </Text>
            </Text>
          </Group>
          <Button
            fz="body_s"
            bg="blue.9"
            w="fit-content"
            onClick={() =>
              navigate('/research-registry?is_clinical_trial=false')
            }
          >
            {bannerData?.button_text ?? 'Explore Research Registry'}
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
};

export default Hero;
