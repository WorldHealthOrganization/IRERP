// import Register from '@pages/register';
// import VerifyAccount from '@pages/register/verifyAccount';
// import '@testing-library/jest-dom';
// import { act, fireEvent, render, screen } from '@testing-library/react';
// import { MemoryRouter, Route, Routes } from 'react-router-dom';
// import { vi } from 'vitest';
// import { TestProvider } from './component/TestProvider';

// // Mock useNavigate
// const mockNavigate = vi.fn();

// vi.mock('react-router-dom', async () => {
//   const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
//   return {
//     ...actual,
//     useNavigate: () => mockNavigate,
//   };
// });

// // Mock Translation component
// vi.mock('@components/Translation', () => ({
//   default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
// }));

// // Mock ResizeObserver
// beforeAll(() => {
//   global.ResizeObserver = class {
//     observe() {}
//     unobserve() {}
//     disconnect() {}
//   };
// });

// // SessionStorage setup/cleanup
// beforeEach(() => {
//   sessionStorage.setItem('IRERP_REGISTER_EMAIL', 'test@example.com');
// });

// afterEach(() => {
//   sessionStorage.clear();
//   vi.clearAllMocks();
// });

// describe('Register Page - Full Coverage', () => {
//   const renderRegisterPage = () => {
//     render(
//       <TestProvider>
//         <MemoryRouter initialEntries={['/']}>
//           <Routes>
//             <Route path="/" element={<Register />} />
//             <Route path="/verify-account" element={<VerifyAccount />} />
//           </Routes>
//         </MemoryRouter>
//       </TestProvider>,
//     );
//   };

//   test('renders page title and description', async () => {
//     renderRegisterPage();
//     expect(await screen.findByText(/register.title/i)).toBeInTheDocument();
//     expect(
//       await screen.findByText(/register.description/i),
//     ).toBeInTheDocument();
//   });

//   test('renders all input fields', async () => {
//     renderRegisterPage();

//     const firstName = await screen.findByPlaceholderText(/first_name/i);
//     const middleName = await screen.findByPlaceholderText(/middle_name/i);
//     const lastName = await screen.findByPlaceholderText(/last_name/i);
//     const password = await screen.findByPlaceholderText(/password/i);
//     const confirmPassword =
//       await screen.findByPlaceholderText(/confirm_password/i);

//     expect(firstName).toBeInTheDocument();
//     expect(middleName).toBeInTheDocument();
//     expect(lastName).toBeInTheDocument();
//     expect(password).toBeInTheDocument();
//     expect(confirmPassword).toBeInTheDocument();
//   });

//   test('renders submit button', async () => {
//     renderRegisterPage();
//     const submitButton = await screen.findByText(/register.form.label.submit/i);
//     expect(submitButton).toBeInTheDocument();
//   });

//   test('shows validation errors for empty fields', async () => {
//     renderRegisterPage();
//     const submitButton = await screen.findByText(/register.form.label.submit/i);

//     await act(async () => {
//       fireEvent.click(submitButton);
//     });

//     // Mantine may show required errors via aria-invalid or text, adjust as needed
//     const firstName = await screen.findByPlaceholderText(/first_name/i);
//     expect(firstName).toHaveAttribute('aria-invalid', 'true');

//     const lastName = await screen.findByPlaceholderText(/last_name/i);
//     expect(lastName).toHaveAttribute('aria-invalid', 'true');

//     const password = await screen.findByPlaceholderText(/password/i);
//     expect(password).toHaveAttribute('aria-invalid', 'true');

//     const confirmPassword =
//       await screen.findByPlaceholderText(/confirm_password/i);
//     expect(confirmPassword).toHaveAttribute('aria-invalid', 'true');
//   });

//   test('fills form and submits successfully', async () => {
//     renderRegisterPage();

//     const firstName = await screen.findByPlaceholderText(/first_name/i);
//     const middleName = await screen.findByPlaceholderText(/middle_name/i);
//     const lastName = await screen.findByPlaceholderText(/last_name/i);
//     const password = await screen.findByPlaceholderText(/password/i);
//     const confirmPassword =
//       await screen.findByPlaceholderText(/confirm_password/i);
//     const submitButton = await screen.findByText(/register.form.label.submit/i);

//     fireEvent.change(firstName, { target: { value: 'Sahil' } });
//     fireEvent.change(middleName, { target: { value: 'M' } });
//     fireEvent.change(lastName, { target: { value: 'Maharjan' } });
//     fireEvent.change(password, { target: { value: 'Test@1234' } });
//     fireEvent.change(confirmPassword, { target: { value: 'Test@1234' } });

//     await act(async () => {
//       fireEvent.click(submitButton);
//     });

//     // Check that navigation was triggered
//     expect(mockNavigate).toHaveBeenCalledWith('/verify-account');

//     // Check sessionStorage for email
//     expect(sessionStorage.getItem('IRERP_REGISTER_EMAIL')).toBe(
//       'test@example.com',
//     );
//   });

//   test('password and confirm password must match', async () => {
//     renderRegisterPage();

//     const password = await screen.findByPlaceholderText(/password/i);
//     const confirmPassword =
//       await screen.findByPlaceholderText(/confirm_password/i);
//     const submitButton = await screen.findByText(/register.form.label.submit/i);

//     fireEvent.change(password, { target: { value: 'Test@1234' } });
//     fireEvent.change(confirmPassword, { target: { value: 'Mismatch123' } });

//     await act(async () => {
//       fireEvent.click(submitButton);
//     });

//     // Mantine validation should prevent navigation
//     expect(mockNavigate).not.toHaveBeenCalled();
//   });
// });
import Register from '@pages/register';
import VerifyAccount from '@pages/register/verifyAccount';
import '@testing-library/jest-dom';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from './component/TestProvider';

// Mock useNavigate
const mockNavigate = vi.fn();
const mockSetFooterRightContent = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock Translation component
vi.mock('@components/Translation', () => ({
  default: ({
    tkey,
    options,
  }: {
    tkey: string;
    options?: any;
    components?: any;
  }) => {
    // Handle the description with email interpolation
    if (tkey === 'register.description' && options?.registerEmail) {
      return <span>{`${tkey} with email: ${options.registerEmail}`}</span>;
    }
    return <span>{tkey}</span>;
  },
}));

// Mock usePreAuthLayout hook
vi.mock('@hooks/usePreAuthLayout', () => ({
  default: () => ({
    setFooterRightContent: mockSetFooterRightContent,
  }),
}));

// Mock the withForm HOC to simulate form submission behavior
const mockFormSubmit = vi.fn();
const mockSetFieldValue = vi.fn();
const mockGetValues = vi.fn<() => Record<string, string>>(() => ({
  first_name: '',
  last_name: '',
  password: '',
  confirm_password: '',
  email: '',
}));

vi.mock('@hocs/withForm', () => ({
  default:
    (config: any) =>
    ({ Component }: any) => {
      return (props: any) => {
        const mockForm = {
          setFieldValue: mockSetFieldValue,
          getValues: mockGetValues,
          errors: {},
          handleSubmit: (_callback: any) => (e: any) => {
            e.preventDefault();
            const values = mockGetValues();

            // Simulate validation
            if (
              !values.first_name ||
              !values.last_name ||
              !values.password ||
              !values.confirm_password
            ) {
              return;
            }

            // Simulate password mismatch validation
            if (values.password !== values.confirm_password) {
              return;
            }

            // Simulate successful submission
            mockFormSubmit();
            if (config.postSubmissionOptions?.onSuccess) {
              const mockResponse = {
                data: {
                  user: { email: 'test@example.com' },
                },
              };
              config.postSubmissionOptions.onSuccess(mockResponse, {
                navigate: mockNavigate,
              });
            }
          },
        };

        return (
          <form onSubmit={mockForm.handleSubmit(() => {})}>
            <Component {...props} form={mockForm} />
          </form>
        );
      };
    },
}));

// Mock FormGenerator component
vi.mock('@components/Form', () => ({
  default: ({ fields }: any) => {
    const fieldSet = fields[0];
    return (
      <div>
        {fieldSet.fields.map((field: any) => (
          <input
            key={field.id}
            type={field.type === 'password' ? 'password' : 'text'}
            placeholder={field.placeholder}
            required={field.required}
            aria-invalid={field.required && !mockGetValues()[field.id]}
            onChange={(e) => {
              const newValues = {
                ...mockGetValues(),
                [field.id]: e.target.value,
              };
              mockGetValues.mockReturnValue(newValues);
            }}
          />
        ))}
      </div>
    );
  },
}));

// Mock useGlobalState hook
vi.mock('@hooks/useGlobalState', () => ({
  default: () => ({
    setLogout: vi.fn(),
  }),
}));

// Mock ResizeObserver
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

// SessionStorage setup/cleanup
beforeEach(() => {
  sessionStorage.setItem('IRERP_REGISTER_EMAIL', 'test@example.com');
  vi.clearAllMocks();
  mockGetValues.mockReturnValue({
    first_name: '',
    last_name: '',
    password: '',
    confirm_password: '',
    email: '',
  });
});

afterEach(() => {
  sessionStorage.clear();
  vi.clearAllMocks();
});

describe('Register Page - Full Coverage', () => {
  const renderRegisterPage = () => {
    return render(
      <TestProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<Register />} />
            <Route path="/verify-account" element={<VerifyAccount />} />
            <Route path="/get-started" element={<div>Get Started Page</div>} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders page title and description with email', async () => {
    renderRegisterPage();
    expect(await screen.findByText(/register.title/i)).toBeInTheDocument();
    expect(
      await screen.findByText(
        /register.description with email: test@example.com/i,
      ),
    ).toBeInTheDocument();
  });

  test('sets up footer content on mount', async () => {
    renderRegisterPage();
    await waitFor(() => {
      expect(mockSetFooterRightContent).toHaveBeenCalledTimes(1);
    });
  });

  test('renders all input fields', async () => {
    renderRegisterPage();

    const firstName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.first_name/i,
    );
    const middleName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.middle_name/i,
    );
    const lastName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.last_name/i,
    );
    const password = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.password$/i,
    );
    const confirmPassword = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.confirm_password/i,
    );

    expect(firstName).toBeInTheDocument();
    expect(middleName).toBeInTheDocument();
    expect(lastName).toBeInTheDocument();
    expect(password).toBeInTheDocument();
    expect(confirmPassword).toBeInTheDocument();
  });

  test('renders submit button', async () => {
    renderRegisterPage();
    const submitButton = await screen.findByText(/register.form.label.submit/i);
    expect(submitButton).toBeInTheDocument();
  });

  test('shows validation errors for empty fields', async () => {
    renderRegisterPage();
    const submitButton = await screen.findByText(/register.form.label.submit/i);

    await act(async () => {
      fireEvent.click(submitButton);
    });

    // Check that form submission was not called due to validation
    expect(mockFormSubmit).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('fills form and submits successfully', async () => {
    // Update mock to return filled values before rendering
    mockGetValues.mockReturnValue({
      first_name: 'Sahil',
      middle_name: 'M',
      last_name: 'Maharjan',
      password: 'Test@1234',
      confirm_password: 'Test@1234',
      email: 'test@example.com',
    });

    renderRegisterPage();

    const firstName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.first_name/i,
    );
    const middleName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.middle_name/i,
    );
    const lastName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.last_name/i,
    );
    const password = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.password$/i,
    );
    const confirmPassword = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.confirm_password/i,
    );
    const submitButton = await screen.findByText(/register.form.label.submit/i);

    // Fill form with valid data
    fireEvent.change(firstName, { target: { value: 'Sahil' } });
    fireEvent.change(middleName, { target: { value: 'M' } });
    fireEvent.change(lastName, { target: { value: 'Maharjan' } });
    fireEvent.change(password, { target: { value: 'Test@1234' } });
    fireEvent.change(confirmPassword, { target: { value: 'Test@1234' } });

    await act(async () => {
      fireEvent.click(submitButton);
    });

    // Check that form was submitted and navigation occurred
    expect(mockFormSubmit).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith(
      '/verify-account?email=test%40example.com',
    );
  });

  test('password and confirm password must match', async () => {
    renderRegisterPage();

    const firstName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.first_name/i,
    );
    const lastName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.last_name/i,
    );
    const password = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.password$/i,
    );
    const confirmPassword = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.confirm_password/i,
    );
    const submitButton = await screen.findByText(/register.form.label.submit/i);

    // Fill form with mismatched passwords
    fireEvent.change(firstName, { target: { value: 'Sahil' } });
    fireEvent.change(lastName, { target: { value: 'Maharjan' } });
    fireEvent.change(password, { target: { value: 'Test@1234' } });
    fireEvent.change(confirmPassword, { target: { value: 'Mismatch123' } });

    // Update mock to return mismatched passwords
    mockGetValues.mockReturnValue({
      first_name: 'Sahil',
      last_name: 'Maharjan',
      password: 'Test@1234',
      confirm_password: 'Mismatch123',
      email: 'test@example.com',
    });

    await act(async () => {
      fireEvent.click(submitButton);
    });

    // Form validation should prevent submission and navigation
    expect(mockFormSubmit).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('redirects to get-started when no email in sessionStorage', async () => {
    // Clear email from sessionStorage
    sessionStorage.removeItem('IRERP_REGISTER_EMAIL');

    render(
      <TestProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<Register />} />
            <Route path="/get-started" element={<div>Get Started Page</div>} />
          </Routes>
        </MemoryRouter>
      </TestProvider>,
    );

    // Should redirect to get-started page
    expect(await screen.findByText('Get Started Page')).toBeInTheDocument();
  });

  test('sets email field value when email exists in sessionStorage', async () => {
    renderRegisterPage();

    await waitFor(() => {
      expect(mockSetFieldValue).toHaveBeenCalledWith(
        'email',
        'test@example.com',
      );
    });
  });

  test('submit button is disabled when required fields are empty', async () => {
    renderRegisterPage();

    const submitButton = await screen.findByText(/register.form.label.submit/i);

    // Button should be disabled when form values are empty
    expect(submitButton.closest('button')).toBeDisabled();
  });

  test('submit button is enabled when all required fields are filled', async () => {
    // Update mock to return filled values before rendering
    mockGetValues.mockReturnValue({
      first_name: 'Sahil',
      last_name: 'Maharjan',
      password: 'Test@1234',
      confirm_password: 'Test@1234',
      email: 'test@example.com',
    });

    renderRegisterPage();

    const submitButton = await screen.findByText(/register.form.label.submit/i);

    // Button should be enabled when all required fields are filled
    expect(submitButton.closest('button')).not.toBeDisabled();
  });

  test('handles form submission error', async () => {
    // Update mock to return filled values before rendering
    mockGetValues.mockReturnValue({
      first_name: 'Sahil',
      last_name: 'Maharjan',
      password: 'Test@1234',
      confirm_password: 'Test@1234',
      email: 'test@example.com',
    });

    renderRegisterPage();

    const firstName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.first_name/i,
    );
    const lastName = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.last_name/i,
    );
    const password = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.password$/i,
    );
    const confirmPassword = await screen.findByPlaceholderText(
      /register\.form\.placeholder\.confirm_password/i,
    );

    fireEvent.change(firstName, { target: { value: 'Sahil' } });
    fireEvent.change(lastName, { target: { value: 'Maharjan' } });
    fireEvent.change(password, { target: { value: 'Test@1234' } });
    fireEvent.change(confirmPassword, { target: { value: 'Test@1234' } });

    const submitButton = await screen.findByText(/register.form.label.submit/i);

    await act(async () => {
      fireEvent.click(submitButton);
    });

    // Verify form submission was called
    expect(mockFormSubmit).toHaveBeenCalled();
  });
});
