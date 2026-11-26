import { TestProvider } from '@/tests/component/TestProvider';
import ActiveStatus from '@components/Table/activeStatus';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
describe('ActiveStatus component', () => {
  const mockSetFilters = vi.fn();

  const defaultProps = {
    filters: {},
    setFilters: mockSetFilters,
  };

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders Active and Inactive buttons and marks Active as selected by default', () => {
    render(
      <TestProvider>
        <ActiveStatus {...defaultProps} />
      </TestProvider>,
    );

    // Check that both labels exist
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();

    // Get the div with data-active=true that wraps Active
    const activeLabel = screen.getByText('Active');
    const activeControl = activeLabel.closest('[data-active="true"]');

    expect(activeControl).toBeInTheDocument();
  });

  it('respects the initial status from filters prop', () => {
    const props = {
      ...defaultProps,
      filters: { status: 'inactive' },
    };

    render(
      <TestProvider>
        <ActiveStatus {...props} />
      </TestProvider>,
    );

    const inactiveLabel = screen.getByText('Inactive');
    const inactiveWrapper = inactiveLabel.closest('[data-active="true"]');

    expect(inactiveWrapper).toBeInTheDocument();
  });

  // test('calls setFilters with active when clicking Active label', async () => {
  //   render(
  //     <TestProvider>
  //       <ActiveStatus {...defaultProps} />
  //     </TestProvider>,
  //   );

  //   // Find label by text "Active"
  //   const activeLabel = screen.getByText('Active').closest('label');
  //   expect(activeLabel).toBeInTheDocument();

  //   if (activeLabel) {
  //     await userEvent.click(activeLabel);
  //   }

  //   expect(mockSetFilters).toHaveBeenCalledWith({ status: 'active' });
  // });

  it('calls setFilters with "inactive" when Inactive button is clicked', () => {
    render(
      <TestProvider>
        <ActiveStatus {...defaultProps} />
      </TestProvider>,
    );

    const inactiveButton = screen.getByText('Inactive');
    fireEvent.click(inactiveButton);

    expect(mockSetFilters).toHaveBeenCalledWith({ status: 'inactive' });
  });

  // it('applies correct styles to the root element', () => {
  //   render(
  //     <TestProvider>
  //       <ActiveStatus {...defaultProps} />
  //     </TestProvider>,
  //   );

  //   const segmentedControl = screen.getByRole('group');
  //   expect(segmentedControl).toHaveClass('!p-0');
  //   expect(segmentedControl).toHaveClass('!gap-0');
  //   expect(segmentedControl).toHaveClass('!border');
  //   expect(segmentedControl).toHaveClass('!border-gray-200');
  //   expect(segmentedControl).toHaveClass('!rounded-xl');
  // });

  // it('applies correct styles to active and inactive buttons', () => {
  //   render(
  //     <TestProvider>
  //       <ActiveStatus {...defaultProps} />
  //     </TestProvider>,
  //   );

  //   const activeButton = screen.getByText('Active').closest('button');
  //   const inactiveButton = screen.getByText('Inactive').closest('button');

  //   // Active button should have active styles
  //   expect(activeButton).toHaveClass('!m-0');
  //   expect(activeButton).toHaveClass('!p-0');
  //   expect(activeButton).toHaveClass('!rounded-none');
  //   expect(activeButton).toHaveClass('data-[active=true]:!bg-white');

  //   // Active label should have active text color
  //   expect(screen.getByText('Active')).toHaveClass(
  //     'data-[active=true]:!text-black',
  //   );

  //   // Inactive label should have inactive text color
  //   expect(screen.getByText('Inactive')).toHaveClass('text-gray-600');
  // });
});
