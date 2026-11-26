import * as useAppBrandingDataHook from '@hooks/useAppBrandingData';
import * as useAppSettingsHook from '@hooks/useAppSettings';
import * as useFetchHook from '@hooks/useFetch';
import BrandingForm from '@pages/auth/settings/platformConfig/components/Branding';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = ResizeObserver;

vi.mock('@mantine/notifications', () => ({
  notifications: {
    show: vi.fn(),
  },
}));

// Mock upload util to avoid side effects
vi.mock('@utils/uploadFile', () => ({
  default: vi.fn(),
}));

describe('BrandingForm Component', () => {
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();

    // Mock hooks with default data
    (
      vi.spyOn(useAppSettingsHook, 'default') as unknown as Mock
    ).mockReturnValue({
      data: {
        data: {
          results: [
            {
              field_key: 'portal_name',
              field_value: 'Test Portal',
              group_name: 'branding',
              field_label: 'Portal Name',
            },
            {
              field_key:
                'does_the_country_have_a_national_organization_committee',
              field_value: 'true',
              group_name: 'branding',
              field_label: 'Has Committee',
            },
          ],
        },
      },
      isLoading: false,
      isError: false,
    });

    (
      vi.spyOn(useAppBrandingDataHook, 'useAppBrandingData') as unknown as Mock
    ).mockReturnValue({
      brandingData: { erc_name: 'Test ERC' },
    });

    (vi.spyOn(useFetchHook, 'default') as unknown as Mock).mockReturnValue({
      data: {
        data: {
          results: [
            { id: 1, name: 'ERC 1' },
            { id: 2, name: 'ERC 2' },
          ],
        },
      },
      isLoading: false,
      isError: false,
    });
  });

  it('renders BrandingForm and basic elements', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <BrandingForm />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByText(/brandingForm.title/i)).toBeInTheDocument();
    expect(screen.getByText(/brandingForm.description/i)).toBeInTheDocument();

    // Check presence of input fields by labels (using Translation keys as placeholders)
    expect(
      screen.getByLabelText(/brandingForm.portalName.label/i),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/brandingForm.platformName.label/i),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('platform-description-input'),
    ).toBeInTheDocument();

    // Buttons
    expect(
      screen.getByRole('button', { name: /brandingForm.discardBtn/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /brandingForm.saveBtn/i }),
    ).toBeInTheDocument();
  });

  it('disables save button when form is not dirty', () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <BrandingForm />
        </MemoryRouter>
      </TestProvider>,
    );

    const saveButton = screen.getByRole('button', {
      name: /brandingForm.saveBtn/i,
    });
    expect(saveButton).toBeDisabled();
  });

  it('enables save button when form is dirty after input change', async () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <BrandingForm />
        </MemoryRouter>
      </TestProvider>,
    );

    const portalNameInput = screen.getByLabelText(
      /brandingForm.portalName.label/i,
    );
    fireEvent.change(portalNameInput, { target: { value: 'New Portal Name' } });

    const saveButton = screen.getByRole('button', {
      name: /brandingForm.saveBtn/i,
    });
    await waitFor(() => {
      expect(saveButton).toBeEnabled();
    });
  });

  it('calls handleDiscard resets the form', async () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <BrandingForm />
        </MemoryRouter>
      </TestProvider>,
    );

    const portalNameInput = screen.getByLabelText(
      /brandingForm.portalName.label/i,
    );
    fireEvent.change(portalNameInput, {
      target: { value: 'Changed Portal Name' },
    });

    const discardButton = screen.getByRole('button', {
      name: /brandingForm.discardBtn/i,
    });
    fireEvent.click(discardButton);

    await waitFor(() => {
      expect(portalNameInput).toHaveValue('Test Portal'); // Original mocked value from settings
    });
  });

  it('shows loading indicator when settings are loading', () => {
    (
      vi.spyOn(useAppSettingsHook, 'default') as unknown as Mock
    ).mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });

    render(
      <TestProvider>
        <MemoryRouter>
          <BrandingForm />
        </MemoryRouter>
      </TestProvider>,
    );

    expect(screen.getByTestId('loader')).toBeInTheDocument();
  });

  // it('displays notification on successful submission', async () => {
  //   const fakeDispatch = vi.fn();

  //   (vi.spyOn(queryClient, 'fetchQuery') as unknown as Mock).mockResolvedValue({
  //     data: {
  //       results: [
  //         {
  //           field_key: 'erc_name',
  //           field_value: 'IRC',
  //           group_name: 'branding',
  //           field_label: 'ERC Name',
  //         },
  //       ],
  //     },
  //   });

  //   const mutationMock = {
  //     isPending: false,
  //     mutate: vi.fn((data, { onSuccess }) => {
  //       onSuccess?.(
  //         {
  //           /* fake response */
  //         },
  //         { dispatch: fakeDispatch },
  //       );
  //     }),
  //     isError: false,
  //   };

  //   render(
  //     <TestProvider>
  //       <MemoryRouter>
  //         <BrandingForm mutation={mutationMock as any} />
  //       </MemoryRouter>
  //     </TestProvider>,
  //   );

  //   // Make form dirty so submit button is enabled
  //   const portalNameInput = screen.getByLabelText(
  //     /brandingForm.portalName.label/i,
  //   );
  //   fireEvent.change(portalNameInput, { target: { value: 'New Portal Name' } });

  //   // Submit form
  //   const submitButton = screen.getByRole('button', {
  //     name: /brandingForm.saveBtn/i,
  //   });
  //   fireEvent.click(submitButton);

  //   await waitFor(() => {
  //     expect(notifications.show).toHaveBeenCalledWith(
  //       expect.objectContaining({
  //         id: 'app-setting-success',
  //         color: 'green',
  //         title: 'Success!',
  //       }),
  //     );
  //   });
  // });
});
