import { Container, Flex, Loader } from '@mantine/core';

const CustomLoader = () => {
  return (
    <Container>
      <Flex
        justify="center"
        align="center"
        h={'calc(100vh - 132px)'}
        data-testid="customLoader-skeleton"
      >
        <Loader data-testid="mantine-loader" size="lg" />
      </Flex>
    </Container>
  );
};

export default CustomLoader;
