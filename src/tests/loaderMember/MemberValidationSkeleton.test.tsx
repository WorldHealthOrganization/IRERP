import MemberValidationSkeleton from '@components/Loader/member/memberValidationSkeleton';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider'; // Adjust the path as per your structure

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

vi.mock('@/components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <>{tkey}</>,
}));

describe('MemberValidationSkeleton component', () => {
  const renderComponent = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <MemberValidationSkeleton />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders six skeleton loaders', async () => {
    renderComponent();

    const skeletons = await screen.findAllByTestId('skeleton-loader');
    expect(skeletons).toHaveLength(6);
  });
});
