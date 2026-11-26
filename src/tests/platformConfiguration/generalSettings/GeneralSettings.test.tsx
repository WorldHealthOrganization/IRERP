import { TestProvider } from '@/tests/component/TestProvider';
import GeneralSettingContainer from '@pages/auth/settings/platformConfig/components/GeneralSetting';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

vi.mock('@/components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <>{tkey}</>,
}));

// vi.mock('@/components/Translation', () => ({
//   default: ({
//     tkey,
//     options,
//   }: {
//     tkey: string;
//     options?: Record<string, string>;
//   }) => {
//     const optionText = options
//       ? ' ' +
//         Object.values(options)
//           .map((val) => `(${val})`)
//           .join(' ')
//       : '';
//     return <>{`${tkey}${optionText}`}</>;
//   },
// }));

describe('general settings page', () => {
  const renderGeneralSettingsData = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <GeneralSettingContainer />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('title check', async () => {
    renderGeneralSettingsData();
    expect(
      await screen.findByText(/generalSetting.title/i),
    ).toBeInTheDocument();
  });
  test('desc check', async () => {
    renderGeneralSettingsData();

    expect(
      await screen.findByText(/generalSetting.description/i),
    ).toBeInTheDocument();
  });
  test('email label check', async () => {
    renderGeneralSettingsData();
    expect(
      await screen.findByLabelText(/generalSetting.email.label/i),
    ).toBeInTheDocument();
  });
  test('email desc check', async () => {
    renderGeneralSettingsData();
    expect(
      await screen.findByText(/generalSetting.email.info/i),
    ).toBeInTheDocument();
  });

  test('submit button', async () => {
    renderGeneralSettingsData();
    const button = await screen.findByTestId('submit-button');
    expect(button).toBeInTheDocument();
  });
  test('discard button', async () => {
    renderGeneralSettingsData();
    const button = await screen.findByTestId('discard-button');
    expect(button).toBeInTheDocument();
  });

  // test('renew warning label check', async () => {
  //   renderGeneralSettingsData();
  //   expect(
  //     await screen.findByLabelText(/generalSetting.renewWarning.label/i),
  //   ).toBeInTheDocument();
  // });

  // test('appoinment label check', async () => {
  //   renderGeneralSettingsData();
  //   expect(
  //     await screen.findByLabelText(/generalSetting.standardAppointment.label/i),
  //   ).toBeInTheDocument();
  // });

  test('otp login label check', async () => {
    renderGeneralSettingsData();

    expect(
      await screen.findByLabelText(/generalSetting.otpRequire.label/i),
    ).toBeInTheDocument();
  });
  test('otp login desc check', async () => {
    renderGeneralSettingsData();
    expect(
      await screen.findByText(/generalSetting.otpRequire.description/i),
    ).toBeInTheDocument();
  });

  test('renew warning desc check', async () => {
    renderGeneralSettingsData();
    expect(
      await screen.findByText(/generalSetting.renewWarning.info/i),
    ).toBeInTheDocument();
  });
});
