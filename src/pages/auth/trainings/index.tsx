import { Container, useMantineTheme } from '@mantine/core';
import TrainingModule from './trainingModule';

const Trainings = () => {
  const theme = useMantineTheme();
  return (
    <Container
      data-testid="training-module-wrapper"
      size="xxxl"
      bg="white"
      w="100%"
      style={{ borderRadius: theme.radius.md }}
      p="md"
    >
      <TrainingModule />
    </Container>
  );
};

export default Trainings;
