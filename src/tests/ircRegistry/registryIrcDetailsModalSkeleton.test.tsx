import { TestProvider } from '@/tests/component/TestProvider';
import RegistryIrcDetailsModalSkeleton from '@pages/exploreRegistries/ircRegistry/components/registryIrcDetailsModalSkeleton';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

describe('Registry IRC Details Modal Skeleton', () => {
  const renderSkeleton = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <RegistryIrcDetailsModalSkeleton />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders all skeleton blocks', async () => {
    renderSkeleton();

    const allSkeletons = await screen.findAllByTestId('registry-skeleton');
    expect(allSkeletons.length).toBe(27);
  });

  test('renders at least one skeleton', async () => {
    renderSkeleton();

    const skeletons = await screen.findAllByTestId('registry-skeleton');
    expect(skeletons[0]).toBeInTheDocument();
  });

  test('includes a wide skeleton block in the card section', async () => {
    renderSkeleton();

    const skeletons = await screen.findAllByTestId('registry-skeleton');
    const wideSkeleton = skeletons.find((el) =>
      el.getAttribute('style')?.includes('width: 50%'),
    );

    expect(wideSkeleton).toBeInTheDocument();
  });
});
