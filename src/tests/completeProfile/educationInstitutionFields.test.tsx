// __tests__/EducationInstitutionFields.test.tsx

import * as useFetchHook from '@hooks/useFetch';
import { useForm } from '@mantine/form';
import EducationInstitutionFields from '@pages/auth/users/completeProfile/educationInstitutionFields';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';

// Mock ResizeObserver for Mantine components
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserver;

// Mock useFetch
vi.mock('@hooks/useFetch', () => ({
  __esModule: true,
  default: vi.fn(),
}));

const mockDegrees = {
  data: {
    data: {
      results: [
        { id: 1, name: 'Bachelor' },
        { id: 2, name: 'Master' },
      ],
    },
  },
  isLoading: false,
  isError: false,
};

const renderComponent = (index = 0, isRemovable = true) => {
  const removeInstituteFields = vi.fn();

  const Wrapper = () => {
    const form = useForm({
      initialValues: {
        educational_institutions: [
          {
            institution: '',
            country: '',
            highest_degree: '',
            files: [],
            program_name: '',
          },
        ],
      },
    });

    return (
      <TestProvider>
        <EducationInstitutionFields
          index={index}
          isRemovable={isRemovable}
          removeInstituteFields={removeInstituteFields}
          // @ts-expect-error ignore
          form={form}
        />
      </TestProvider>
    );
  };

  render(<Wrapper />);

  return { removeInstituteFields };
};

describe('EducationInstitutionFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useFetchHook.default as ReturnType<typeof vi.fn>).mockReturnValue(
      mockDegrees,
    );
  });

  it('renders all input fields correctly', async () => {
    renderComponent();

    expect(await screen.findByText(/Institute/i)).toBeInTheDocument();
    expect(screen.getByText(/Country/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Highest Educational Qualification/i),
    ).toBeInTheDocument();
    // expect(screen.getByText(/Upload proof of completion/i)).toBeInTheDocument();
    // expect(screen.getByText(/field of study/i)).toBeInTheDocument();
  });

  it('renders the remove icon when isRemovable is true', () => {
    renderComponent(0, true);
    expect(screen.getByTestId('remove-icon-0')).toBeInTheDocument();
  });

  it('does not render the remove icon when isRemovable is false', () => {
    renderComponent(0, false);
    expect(screen.queryByTestId('remove-icon-0')).not.toBeInTheDocument();
  });

  it('calls removeInstituteFields when remove icon is clicked', () => {
    const { removeInstituteFields } = renderComponent(0, true);
    fireEvent.click(screen.getByTestId('remove-icon-0'));
    expect(removeInstituteFields).toHaveBeenCalledWith(0);
  });

  it('loads degree options using useFetch', () => {
    renderComponent();
    expect(useFetchHook.default).toHaveBeenCalledWith(
      '/degrees',
      'get',
      {},
      'is_active=true',
    );
  });
});
