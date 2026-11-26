import { TestProvider } from '@/tests/component/TestProvider';
import * as downloadFileLib from '@libs/downloadAuthFile';
import * as themeHook from '@mantine/core';
import FileOldNewValue from '@pages/auth/ircReview/ircSummary/components/followupOldNewValue/components/FileOldNewValue';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, it, vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock theme
vi.mock('@mantine/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@mantine/core')>();
  return {
    ...actual,
    useMantineTheme: vi.fn(),
  };
});

// Mock downloadAuthFile
vi.mock('@libs/downloadAuthFile', () => ({
  __esModule: true,
  default: vi.fn(),
}));

describe('<FileOldNewValue />', () => {
  const mockDownload = downloadFileLib.default as ReturnType<typeof vi.fn>;

  const mockTheme = {
    colors: {
      blue: Array(11).fill('#0000ff'),
      orange: Array(11).fill('#ffa500'),
    },
  };

  beforeEach(() => {
    mockDownload.mockReset();
    (themeHook.useMantineTheme as any).mockReturnValue(mockTheme);
  });

  const mockField = {
    field_name: 'report',
    updated_value: {
      report: [
        {
          file: 'https://example.com/new-file.pdf',
          title: 'Report',
        },
      ],
    },
    value: {
      report: [
        {
          file: 'https://example.com/old-file.pdf',
          title: 'Report',
        },
      ],
    },
  } as unknown as ComponentProps<typeof FileOldNewValue>['data'];

  it('renders both new and old file badges and triggers download on click', () => {
    render(
      <TestProvider>
        <FileOldNewValue data={mockField} />
      </TestProvider>,
    );

    // Expect both badges
    const newBadge = screen.getByText(/New Report/i);
    const oldBadge = screen.getByText(/Old Report/i);

    expect(newBadge).toBeInTheDocument();
    expect(oldBadge).toBeInTheDocument();

    // Trigger click on new file
    fireEvent.click(newBadge);
    expect(mockDownload).toHaveBeenCalledWith(
      'https://example.com/new-file.pdf',
    );

    // Trigger click on old file
    fireEvent.click(oldBadge);
    expect(mockDownload).toHaveBeenCalledWith(
      'https://example.com/old-file.pdf',
    );

    expect(mockDownload).toHaveBeenCalledTimes(2);
  });

  it('does not render badges if values are empty', () => {
    render(
      <TestProvider>
        <FileOldNewValue
          data={
            {
              field_name: 'report',
              updated_value: { report: [] },
              value: { report: [] },
            } as unknown as ComponentProps<typeof FileOldNewValue>['data']
          }
        />
      </TestProvider>,
    );

    expect(screen.queryByText(/New Report/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Old Report/i)).not.toBeInTheDocument();
    expect(mockDownload).not.toHaveBeenCalled();
  });
});
