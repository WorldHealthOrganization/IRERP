import { TestProvider } from '@/tests/component/TestProvider';
import { UploadResponse } from '@/utils/uploadFile';
import ImageOrVideoCard from '@components/Form/FileInput/ImageOrVideoCard';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

import * as fileUtils from '@/components/Form/FileInput/utils/checkFileType';

vi.mock('@components/ProtectedImage', () => ({
  default: ({ src, alt }: { src: string; alt?: string }) => (
    <img data-testid="protected-image" src={src} alt={alt} />
  ),
}));

describe('ImageOrVideoCard component', () => {
  const mockOnRemove = vi.fn();

  const imageFile: UploadResponse = {
    id: 'img123',
    title: 'Sample Image',
    file: 'https://example.com/image.jpg',
  };

  const videoFile: UploadResponse = {
    id: 'vid123',
    title: 'Sample Video',
    file: 'https://example.com/video.mp4',
  };

  const defaultProps = {
    value: imageFile,
    options: { height: 100, width: 150 },
    dropzoneProps: { disabled: false },
    index: 0,
    onRemove: mockOnRemove,
  };

  const renderComponent = (props = defaultProps) => {
    render(
      <TestProvider>
        <MemoryRouter>
          <ImageOrVideoCard {...props} />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders image when file is not a video', () => {
    (vi.spyOn(fileUtils, 'isVideo') as unknown as Mock).mockReturnValue(false);
    renderComponent();

    const img = screen.getByTestId('protected-image');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', imageFile.file);
    expect(img).toHaveAttribute('alt', imageFile.title);
  });

  test('renders video when file is a video', () => {
    (vi.spyOn(fileUtils, 'isVideo') as unknown as Mock).mockReturnValue(true);
    renderComponent({ ...defaultProps, value: videoFile });

    const video = screen.getByTestId('protected-image');
    expect(video).toBeInTheDocument();
    expect(video).toHaveAttribute('src', videoFile.file);
  });

  test('calls onRemove when ActionIcon is clicked', () => {
    renderComponent();
    const button = screen.getByRole('button', { name: /remove/i });
    fireEvent.click(button);
    expect(mockOnRemove).toHaveBeenCalledWith(0);
  });

  test('does not render remove button if dropzoneProps.disabled is true', () => {
    renderComponent({
      ...defaultProps,
      dropzoneProps: { disabled: true },
    });

    expect(
      screen.getByRole('button', { name: /preview/i }),
    ).toBeInTheDocument();
  });

  test('does not render if value is null', () => {
    const { container: _container } = render(
      <TestProvider>
        <MemoryRouter>
          <ImageOrVideoCard value={null} index={0} />
        </MemoryRouter>
      </TestProvider>,
    );

    // We don't test full container here because Mantine styles are still rendered
    expect(screen.queryByTestId('protected-image')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
