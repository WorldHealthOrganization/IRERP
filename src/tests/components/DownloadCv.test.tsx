import DownloadCV from '@/components/DownloadCV';
import downloadAuthFile from '@libs/downloadAuthFile';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock useFetch
vi.mock('@hooks/useFetch', () => ({
  default: () =>
    ({
      data: {
        data: {
          resume: 'https://example.com/files/test-resume.pdf',
        },
      },
      isLoading: false,
    }) as {
      data: { data: { resume: string } };
      isLoading: boolean;
    },
}));

vi.mock('@libs/downloadAuthFile', () => ({
  default: vi.fn(),
}));

describe('DownloadCV', () => {
  it('should render download button with correct props and handle click', () => {
    render(
      <DownloadCV userId="123">
        {(props) => (
          <button data-testid="download-button" {...props}>
            Download CV
          </button>
        )}
      </DownloadCV>,
    );

    const button = screen.getByTestId('download-button');

    expect(button).toBeInTheDocument();
    fireEvent.click(button);
    expect(downloadAuthFile).toHaveBeenCalledWith(
      'https://example.com/files/test-resume.pdf',
    );
  });
});
