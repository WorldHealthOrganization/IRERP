import CustomLoader from '@components/Loader';
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { TestProvider } from '../component/TestProvider';

describe('CustomLoader Component', () => {
  test('renders the loader container', () => {
    render(
      <TestProvider>
        <CustomLoader />
      </TestProvider>,
    );
    const loaderContainer = screen.getByTestId('customLoader-skeleton');
    expect(loaderContainer).toBeInTheDocument();
  });
  test('renders Mantine Loader inside the container', () => {
    render(
      <TestProvider>
        <CustomLoader />
      </TestProvider>,
    );

    const loader = screen.getByTestId('mantine-loader');
    expect(loader).toBeInTheDocument();
  });
});
