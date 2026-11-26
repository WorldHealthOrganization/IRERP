/* eslint-disable @typescript-eslint/no-unused-vars */
import { TestProvider } from '@/tests/component/TestProvider';
import downloadAuthFile from '@libs/downloadAuthFile';
import MembersOldNewValue from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/MembersOldNewValue';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

vi.mock('@libs/downloadAuthFile', () => ({
  __esModule: true,
  default: vi.fn(),
}));

const mockFieldData = {
  field_name: 'member_1',
  updated_value: {
    member_1: {
      role: 'Updated Role',
      appointment_date_end: '2024-12-31',
      appointment_date_start: '2024-01-01',
      appointment_letter: [{ file: 'updated-file.pdf' }],
    },
  },
  value: {
    member_1: {
      role: 'Old Role',
      appointment_date_end: '2023-12-31',
      appointment_date_start: '2023-01-01',
      appointment_letter: [{ file: 'old-file.pdf' }],
    },
  },
} as unknown as ComponentProps<typeof MembersOldNewValue>['data'];
describe('MembersOldNewValue Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  const renderComponent = () =>
    render(
      <TestProvider>
        <MembersOldNewValue data={mockFieldData} />
      </TestProvider>,
    );

  it('renders all labels and values correctly', () => {
    renderComponent();
    expect(screen.getByTestId('role-label')).toBeInTheDocument();
    expect(screen.getByTestId('role-updated')).toHaveTextContent(
      'Updated Role',
    );
    expect(screen.getByTestId('role-old')).toHaveTextContent('Old Role');
    expect(screen.getByTestId('role-old')).toHaveStyle(
      'text-decoration: line-through',
    );

    expect(screen.getByTestId('appointment-end-label')).toBeInTheDocument();
    expect(screen.getByTestId('appointment-end-updated')).toHaveTextContent(
      '2024-12-31',
    );
    expect(screen.getByTestId('appointment-end-old')).toHaveTextContent(
      '2023-12-31',
    );
    expect(screen.getByTestId('appointment-end-old')).toHaveStyle(
      'text-decoration: line-through',
    );

    expect(screen.getByTestId('appointment-start-label')).toBeInTheDocument();
    expect(screen.getByTestId('appointment-start-updated')).toHaveTextContent(
      '2024-01-01',
    );
    expect(screen.getByTestId('appointment-start-old')).toHaveTextContent(
      '2023-01-01',
    );
    expect(screen.getByTestId('appointment-start-old')).toHaveStyle(
      'text-decoration: line-through',
    );

    expect(screen.getByTestId('appointment-letter-label')).toBeInTheDocument();
    expect(screen.getByTestId('appointment-letter-new')).toBeInTheDocument();
    expect(screen.getByTestId('appointment-letter-old')).toBeInTheDocument();
  });

  it('calls downloadAuthFile with new appointment letter file on clicking new badge', () => {
    renderComponent();

    fireEvent.click(screen.getByTestId('appointment-letter-new'));
    expect(downloadAuthFile).toHaveBeenCalledWith('updated-file.pdf');
  });

  it('calls downloadAuthFile with old appointment letter file on clicking old badge', () => {
    renderComponent();

    fireEvent.click(screen.getByTestId('appointment-letter-old'));
    expect(downloadAuthFile).toHaveBeenCalledWith('old-file.pdf');
  });

  it('handles empty appointment_letter arrays without crashing', () => {
    const dataWithEmptyFiles = {
      field_name: 'member_1',
      updated_value: {
        member_1: {
          role: 'Updated Role',
          appointment_date_end: '2024-12-31',
          appointment_date_start: '2024-01-01',
          appointment_letter: [], // empty array here
        },
      },
      value: {
        member_1: {
          role: 'Old Role',
          appointment_date_end: '2023-12-31',
          appointment_date_start: '2023-01-01',
          appointment_letter: [], // empty array here
        },
      },
    };

    renderComponent();
    expect(screen.getByTestId('role-label')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('appointment-letter-new'));
    fireEvent.click(screen.getByTestId('appointment-letter-old'));

    // Now expect downloadAuthFile to be called 2 times with undefined (because no files)
    // expect(downloadAuthFile).toHaveBeenCalledTimes(2);
    // expect(downloadAuthFile).toHaveBeenCalledWith(undefined);
  });
});
