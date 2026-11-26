import { IResponse } from '@/interface/api.interface';
import { LandingPage } from '@/validations/landingPage.validation';
import useFetch from '@hooks/useFetch';
import { Box } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Hero from './hero/hero';
import Objective from './objective/objective';
import Research from './research/research';

const Home = () => {
  const [searchParams] = useSearchParams();
  const homePageDetails = useFetch<'get', IResponse<LandingPage>>(
    '/landing-pages/',
    'get',
    { noAuth: true },
  );
  // @ts-expect-error --> results will be key
  const data: LandingPage[] = homePageDetails?.data?.data?.results || [];
  const bannerData = data.find((item) => item.type === 'banner');
  const objectivesData = data.filter((item) => item.type === 'objectives');
  const researchData = data.filter(
    (item) => item.type === 'supported_research_endeavours',
  );
  const redirectMessage = searchParams.get('redirect_message');
  const redirectStatus = searchParams.get('redirect_status');

  useEffect(() => {
    if (redirectMessage && redirectStatus) {
      const getColor = () => {
        if (redirectStatus === 'success') {
          return 'green';
        } else if (redirectStatus === 'error') {
          return 'red';
        } else {
          return 'blue';
        }
      };
      notifications.show({
        title: '',
        message: redirectMessage,
        color: getColor(),
        autoClose: 3000,
      });
    }
  }, []);

  return (
    <Box>
      <Hero bannerData={bannerData as LandingPage} />
      <Objective objectivesData={objectivesData} />
      <Research researchData={researchData} />
    </Box>
  );
};

export default Home;
