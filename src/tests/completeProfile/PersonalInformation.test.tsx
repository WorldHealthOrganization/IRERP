import PersonalInformationForm from '@pages/auth/users/completeProfile/personalInformation';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
describe('personal information test', () => {
  beforeAll(() => {
    vi.setConfig({ testTimeout: 1500000 });
  });
  const renderPersonalInformationForm = async () => {
    return await render(
      <TestProvider>
        <MemoryRouter>
          <PersonalInformationForm />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the title "Personal Details"', async () => {
    await renderPersonalInformationForm();
    expect(await screen.findByText('Personal Details')).toBeInTheDocument();
  });

  test('renders the description text', async () => {
    await renderPersonalInformationForm();
    expect(
      await screen.findByText('Let us know more about you to get started.'),
    ).toBeInTheDocument();
  });

  test('renders Date of Birth input', async () => {
    await renderPersonalInformationForm();

    const dobInput = screen.getByPlaceholderText(/enter your date of birth/i);
    expect(dobInput).toBeInTheDocument();
  });

  test('renders gender options', async () => {
    await renderPersonalInformationForm();

    const maleOptions = await screen.findAllByText(/male/i);
    expect(maleOptions.length).toBeGreaterThan(0);

    const femaleOptions = screen.getAllByText(/female/i);
    expect(femaleOptions.length).toBeGreaterThan(0);

    const otherOptions = screen.getAllByText(/other/i);
    expect(otherOptions.length).toBeGreaterThan(0);
  });
  test('renders Nationality dropdown', async () => {
    await renderPersonalInformationForm();

    const nationalityElements = await screen.findAllByText(/nationality/i);
    expect(nationalityElements.length).toBeGreaterThan(0);
  });
  test('renders Phone Number input', async () => {
    await renderPersonalInformationForm();

    const phoneInput = await screen.findByTestId('phone-number');
    expect(phoneInput).toBeInTheDocument();
  });

  test('renders Government ID upload field', async () => {
    await renderPersonalInformationForm();

    const govIdInput = await screen.findByTestId('government-id');
    expect(govIdInput).toBeInTheDocument();
  });

  test('renders Continue button', async () => {
    await renderPersonalInformationForm();
    expect(
      await screen.findByRole('button', { name: /continue/i }),
    ).toBeInTheDocument();
  });
});
