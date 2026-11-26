import { useInitializeComments } from '@hooks/comments/useInitializeComments';
import { Center, Loader } from '@mantine/core';
import { ScrollRestoration } from 'react-router-dom';
import useProtocolId from '../hooks/useProtocolId';
import AboutYourResearchFields from './components/aboutYourResearchComponents';

export default function AboutYourResearchForm() {
  useProtocolId('about.id', { isFirstPage: true });
  const { isLoading } = useInitializeComments('about');
  if (isLoading) {
    return (
      <Center w="100%" h="100%">
        <Loader />
      </Center>
    );
  }
  return (
    <>
      <ScrollRestoration />
      <AboutYourResearchFields />
    </>
  );
}
