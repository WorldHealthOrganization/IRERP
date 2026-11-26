import { TestProvider } from '@/tests/component/TestProvider';
import NoData from '@components/Table/NoData';
import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';

describe('NoData component', () => {
  const renderNoData = (props = {}) => {
    render(
      <TestProvider>
        <MantineProvider>
          <NoData {...props} />
        </MantineProvider>
      </TestProvider>,
    );
  };

  test('renders fallback image with correct alt and src', () => {
    renderNoData();
    const image = screen.getByRole('img', { name: /no data/i });
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute(
      'src',
      expect.stringContaining('no-data.png'),
    );
  });

  test('renders custom image when image prop is a string', () => {
    const customImage = 'custom-image.png';
    renderNoData({ image: customImage });
    const image = screen.getByRole('img', { name: /no data/i });
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', customImage);
  });

  test('renders custom image when image prop is string', () => {
    renderNoData({ image: 'custom-image.png' });

    const img = screen.getByRole('img', { name: /no data/i });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', 'custom-image.png');
  });

  test('renders notFoundMessage if provided', () => {
    const message = 'Custom not found message';
    renderNoData({ notFoundMessage: message });
    expect(screen.getByText(message)).toBeInTheDocument();
  });

  test('renders searchOption if provided', () => {
    const option = 'Try these options';
    renderNoData({ searchOption: option });
    expect(screen.getByText(option)).toBeInTheDocument();
  });
});
