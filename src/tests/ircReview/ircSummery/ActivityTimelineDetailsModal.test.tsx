import { TestProvider } from '@/tests/component/TestProvider';
import { TActivityTimeline } from '@/validations/activityTimeline.validation';
import { TFollowUps } from '@/validations/followup.validation';
import { usePlatformSettings } from '@hooks/useAppSettings';
import ActivityTimelineDetailsModal from '@pages/auth/ircReview/ircSummary/components/activityTimeline/components/ActivityTimelineDetailsModal';
import { render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
// Mock dependencies
vi.mock('@hooks/useAppSettings');
vi.mock('@mantine/modals');

const mockUsePlatformSettings = usePlatformSettings as unknown as Mock;

describe('ActivityTimelineDetailsModal', () => {
  const mockData = {
    summary: 'Test Summary',
    additional_info: 'Test additional info',
    action: {
      type: 'comment',
      data: 'Test comment data',
      files: [
        {
          file: 'test.jpg',
          title: 'Test Image',
        },
        {
          file: 'test.pdf',
          title: 'Test PDF',
        },
      ],
    },
  } as unknown as TActivityTimeline<TFollowUps>;

  // const mockFollowUpData: TActivityTimeline<TFollowUps> = {
  //   summary: 'Follow Up Summary',
  //   additional_info: 'Follow Up additional info',
  //   action: {
  //     type: 'followup',
  //     data: [
  //       {
  //         is_section: false,
  //         section: null,
  //         fields: [
  //           {
  //             field_title: 'test_field',
  //             form_group: 'test_group',
  //             field_name: 'test_name',
  //             value: 'test_value',
  //           },
  //         ],
  //         content: 'Test content',
  //         irc_feedback: 'Test feedback',
  //         status: 'fixed',
  //       },
  //     ],
  //   },
  // };

  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePlatformSettings.mockReturnValue({
      settings: {
        erc_name: 'Test ERC',
      },
      isLoading: false,
      isFetching: false,
      isSuccess: true,
      isError: false,
      error: null,
    });
  });

  const renderComponent = (data = mockData) => {
    return render(
      <TestProvider>
        <ActivityTimelineDetailsModal data={data} />
      </TestProvider>,
    );
  };

  it('renders default values when data is empty', () => {
    renderComponent({} as TActivityTimeline<TFollowUps>);

    expect(
      screen.getByText(/activityTimelineDetail\.title/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/activityTimelineDetail\.description/),
    ).toBeInTheDocument();
  });

  // it('renders document files correctly', () => {
  //   renderComponent();

  //   // Test PDF button
  //   const pdfButton = screen.getByTestId('file-button-test-pdf');
  //   expect(pdfButton).toBeInTheDocument();
  //   expect(pdfButton).toHaveAttribute('href', 'test.pdf');
  //   expect(pdfButton).toHaveTextContent('Test PDF');

  //   // Test Image button
  //   const imageButton = screen.getByTestId('file-button-test-image');
  //   expect(imageButton).toBeInTheDocument();
  //   expect(imageButton).toHaveAttribute('href', 'test.jpg');
  //   expect(imageButton).toHaveTextContent('Test Image');
  // });

  it('handles missing files array gracefully', () => {
    const noFilesData = {
      ...mockData,
      action: {
        ...mockData.action,
        files: undefined,
      },
    };

    renderComponent(noFilesData as unknown as TActivityTimeline<TFollowUps>);

    expect(screen.queryByText('Test Image')).not.toBeInTheDocument();
  });
});
