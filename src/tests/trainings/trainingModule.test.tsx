import TrainingModule from '@pages/auth/trainings/trainingModule';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

describe('Training Module Page', () => {
  const renderTrainingModule = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <TrainingModule />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders heading text', async () => {
    renderTrainingModule();

    expect(
      await screen.findByText(/Trainings module coming soon/i),
    ).toBeInTheDocument();
  });

  test('renders description text', async () => {
    renderTrainingModule();

    expect(
      await screen.findByText(
        /You’ll soon be able to view, submit, and track research trainings/i,
      ),
    ).toBeInTheDocument();
  });

  test('renders notification text', async () => {
    renderTrainingModule();

    expect(
      await screen.findByText(/We will notify you when trainings go live/i),
    ).toBeInTheDocument();
  });

  test('renders the training image', async () => {
    renderTrainingModule();

    const image = await screen.findByRole('img'); // <Image> from Mantine renders an img element
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute(
      'src',
      expect.stringContaining('empty-state'),
    );
  });
});
