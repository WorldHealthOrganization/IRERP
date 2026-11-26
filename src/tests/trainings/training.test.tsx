import Trainings from '@pages/auth/trainings';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

describe('Trainings Page', () => {
  const renderTrainings = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Trainings />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders training module wrapper', async () => {
    renderTrainings();
    const wrapper = await screen.findByTestId('training-module-wrapper');
    expect(wrapper).toBeInTheDocument();
  });
});
