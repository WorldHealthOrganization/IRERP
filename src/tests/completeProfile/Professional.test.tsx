import { Grid } from '@mantine/core';
import ProfessionalInformationForm from '@pages/auth/users/completeProfile/professionalInformation';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TestProvider } from '../component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
describe('Professional Information', () => {
  const renderProfessionalInformation = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Grid>
            <ProfessionalInformationForm />
          </Grid>
        </MemoryRouter>
      </TestProvider>,
    );
  };
  test('renders form title and description', async () => {
    renderProfessionalInformation();
    expect(
      await screen.findByText(
        /completeProfile\.steps\.professionalInfo\.title/i,
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /completeProfile\.steps\.professionalInfo\.description/i,
      ),
    ).toBeInTheDocument();
  });
  test('displays institution fields when "yes" is selected', async () => {
    renderProfessionalInformation();

    const yesButton = await screen.findByText('Yes');
    fireEvent.click(yesButton);

    await waitFor(() => {
      expect(screen.getByText('Add another institution')).toBeInTheDocument();
    });
  });
  test('adds and removes institute fields dynamically', async () => {
    renderProfessionalInformation();

    fireEvent.click(screen.getByText('Yes'));

    await waitFor(() => {
      expect(screen.getAllByText(/institution/i).length).toBeGreaterThan(0);
    });

    const addButton = screen.getByText('Add another institution');
    fireEvent.click(addButton);
    fireEvent.click(addButton);

    await waitFor(() => {
      const alerts = screen.queryByText(
        'You can only add up to 3 institutions.',
      );
      expect(alerts).toBeInTheDocument();
    });
  });
  test('disables institution fields when "no" is selected', async () => {
    renderProfessionalInformation();

    fireEvent.click(screen.getByText('Yes'));
    await waitFor(() => {
      expect(screen.getByText('Add another institution')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('No'));

    await waitFor(() => {
      expect(
        screen.queryByText('Add another institution'),
      ).not.toBeInTheDocument();
    });
  });
});
