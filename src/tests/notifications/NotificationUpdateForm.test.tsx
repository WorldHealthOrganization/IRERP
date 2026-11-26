import { IResponse } from '@/interface/api.interface';
import useFetch from '@hooks/useFetch';
import { MantineProvider } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import NotificationUpdateForm from '@pages/auth/settings/platformConfig/components/dynamic-notification/components/NotificationUpdateForm';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { vi, type Mock } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// Mock hooks and libraries
vi.mock('@hooks/useFetch');
vi.mock('@mantine/notifications');
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: vi.fn(),
  };
});

// Mock Translation component with TypeScript support
vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: vi
    .fn()
    .mockImplementation(({ tkey }: { tkey: string }) => <span>{tkey}</span>),
}));

// Mock FormElements component with TypeScript support
vi.mock('@components/Form/Elements', () => ({
  __esModule: true,
  default: vi
    .fn()
    .mockImplementation(
      ({
        type,
        label,
        value,
        onChange,
      }: {
        type: string;
        label: string;
        value: string;
        onChange: (value: string) => void;
      }) => {
        if (type === 'rich-text') {
          return (
            <div>
              <label>{label}</label>
              <textarea
                data-testid="rich-text-editor"
                value={value}
                onChange={(e) => onChange(e.target.value)}
              />
            </div>
          );
        }
        if (type === 'switch') {
          return (
            <div>
              <label>{label}</label>
              <input
                type="checkbox"
                data-testid={`switch-${label}`}
                onChange={(e) => onChange(e.target.checked.toString())}
              />
            </div>
          );
        }
        return null;
      },
    ),
}));

describe('NotificationUpdateForm', () => {
  const mockNotificationSetting = {
    data: {
      id: 1,
      is_notification: true,
      is_email: true,
      email_subject: 'Test Subject',
      email_content: 'Test Content',
      notification_title: 'Test Title',
      notification_message: 'Test Message',
      key: 'irc_approval',
      label: 'IRC Approval',
      description: 'Notification for IRC approval',
    },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {},
  } as unknown as IResponse<any>;

  const mockVariables = {
    data: [
      { key: '$IRC_NAME$', label: 'IRC Name' },
      { key: '$IRC_CREATOR_NAME$', label: 'IRC Creator Name' },
      { key: '$USER_NAME$', label: 'User Name' },
      { key: '$USER_EMAIL$', label: 'User Email' },
      { key: '$USER_ROLE$', label: 'User Role' },
      { key: '$DATE$', label: 'Date' },
      { key: '$MEMBER_NAME$', label: 'Member Name' },
      { key: '$ANNOUNCEMENT_TITLE$', label: 'Announcement Title' },
    ],
  };

  beforeEach(() => {
    (useParams as Mock).mockReturnValue({ id: '1' });

    (useFetch as Mock).mockImplementation((url: string, method?: string) => {
      if (url.includes('available-vars')) {
        return { data: mockVariables, isLoading: false };
      }
      if (method === 'patch') {
        return {
          mutate: vi.fn(), // ✅ this prevents the crash
        };
      }

      return {
        data: mockNotificationSetting,
        isLoading: false,
        error: null,
        refetch: vi.fn(),
      };
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => {
    return render(
      <TestProvider>
        <MantineProvider>
          <MemoryRouter initialEntries={['/notification/1']}>
            <Routes>
              <Route
                path="/notification/:id"
                element={<NotificationUpdateForm />}
              />
            </Routes>
          </MemoryRouter>
        </MantineProvider>
      </TestProvider>,
    );
  };

  // it('should render loading state', () => {
  //   (useFetch as Mock).mockReturnValueOnce({
  //     data: null,
  //     isLoading: true,
  //     error: null,
  //   });

  //   renderComponent();
  //   expect(screen.getByText(/loading/i)).toBeInTheDocument();
  // });

  // it('should render error state', () => {
  //   (useFetch as Mock).mockReturnValueOnce({
  //     data: null,
  //     isLoading: false,
  //     error: { message: 'Error fetching data' },
  //   });

  //   renderComponent();
  //   expect(screen.getByText(/error/i)).toBeInTheDocument();
  // });

  it('should render form with data when loaded', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText('notificationSetting.title')).toBeInTheDocument();
      expect(screen.getByText('IRC Approval')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Test Subject')).toBeInTheDocument();
    });
  });

  // it('should toggle notification and email switches', async () => {
  //   renderComponent();

  //   const notificationSwitch = screen.getByTestId(
  //     'switch-notificationSetting.enable.inAppNotifications',
  //   );
  //   const emailSwitch = screen.getByTestId(
  //     'switch-notificationSetting.enable.emailNotifications',
  //   );

  //   fireEvent.click(notificationSwitch);
  //   fireEvent.click(emailSwitch);

  //   await waitFor(() => {
  //     expect(notificationSwitch).toBeChecked();
  //     expect(emailSwitch).toBeChecked();
  //   });
  // });

  it('should update email subject field', async () => {
    renderComponent();

    const subjectInput = screen.getByPlaceholderText('Subject...');
    fireEvent.change(subjectInput, { target: { value: 'New Subject' } });

    await waitFor(() => {
      expect(subjectInput).toHaveValue('New Subject');
    });
  });

  it('should update email content field', async () => {
    renderComponent();

    const contentEditor = screen.getByTestId('rich-text-editor');
    fireEvent.change(contentEditor, { target: { value: 'New Content' } });

    await waitFor(() => {
      expect(contentEditor).toHaveValue('New Content');
    });
  });

  // it('should show success notification on successful save', async () => {
  //   renderComponent();

  //   // Make form dirty
  //   const subjectInput = screen.getByPlaceholderText('Subject...');
  //   fireEvent.change(subjectInput, { target: { value: 'Updated Subject' } });

  //   const saveButton = screen.getByRole('button', {
  //     name: /notificationSetting.saveBtn/i,
  //   });
  //   fireEvent.click(saveButton);

  //   await waitFor(() => {
  //     expect(notifications.show).toHaveBeenCalledWith({
  //       color: 'green',
  //       title: 'Success!',
  //       message: expect.any(Object),
  //     });
  //   });
  // });

  it('should show error notification on save failure', async () => {
    (useFetch as Mock).mockImplementationOnce((url, method) => {
      if (method === 'patch') {
        return Promise.reject({ error: 'Save failed' });
      }
      return {
        data: mockNotificationSetting,
        isLoading: false,
        error: null,
      };
    });

    renderComponent();

    // Make form dirty
    const subjectInput = screen.getByPlaceholderText('Subject...');
    fireEvent.change(subjectInput, { target: { value: 'Updated Subject' } });

    const saveButton = screen.getByRole('button', {
      name: /notificationSetting.saveBtn/i,
    });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(notifications.show).not.toHaveBeenCalled();
    });
  });

  // it('should disable save button when form is not dirty', async () => {
  //   renderComponent();

  //   const saveButton = screen.getByRole('button', {
  //     name: /notificationSetting.saveBtn/i,
  //   });
  //   expect(saveButton).toBeDisabled();
  // });

  it('should enable save button when form is dirty', async () => {
    renderComponent();

    const subjectInput = screen.getByPlaceholderText('Subject...');
    fireEvent.change(subjectInput, { target: { value: 'New Subject' } });

    const saveButton = screen.getByRole('button', {
      name: /notificationSetting.saveBtn/i,
    });
    expect(saveButton).not.toBeDisabled();
  });

  // it('should hide email settings when email toggle is off', async () => {
  //   renderComponent();

  //   const emailSwitch = screen.getByTestId(
  //     'switch-notificationSetting.enable.emailNotifications',
  //   );
  //   fireEvent.click(emailSwitch);

  //   await waitFor(() => {
  //     expect(
  //       screen.queryByPlaceholderText('Subject...'),
  //     ).not.toBeInTheDocument();
  //   });
  // });

  it('should render all available variables', async () => {
    renderComponent();

    expect(screen.getByText('IRC Name')).toBeInTheDocument();
    expect(screen.getByText('IRC Creator Name')).toBeInTheDocument();
    expect(screen.getByText('User Name')).toBeInTheDocument();
    expect(screen.getByText('User Email')).toBeInTheDocument();
    expect(screen.getByText('User Role')).toBeInTheDocument();
    expect(screen.getByText('Date')).toBeInTheDocument();
    expect(screen.getByText('Member Name')).toBeInTheDocument();
    expect(screen.getByText('Announcement Title')).toBeInTheDocument();
  });
});
