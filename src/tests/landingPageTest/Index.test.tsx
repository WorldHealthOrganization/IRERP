import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Home from '../../pages/home/index';
import { TestProvider } from '../component/TestProvider';

// The landing page content comes from the CMS (/landing-pages/), so serve a
// fixture for it; other requests go through the real hook.
const landingPages = [
  {
    id: 1,
    type: 'banner',
    title: 'Banner title',
    description: 'Banner description',
    button_text: 'Browse the registry',
    image_url: [],
  },
  {
    id: 2,
    type: 'objectives',
    title: 'Faster reviews',
    description: 'Shorter turnaround for ethics reviews.',
    image_url: [],
  },
  {
    id: 3,
    type: 'supported_research_endeavours',
    title: 'Registered studies',
    description: 'Studies registered on the platform.',
    numerology: 42,
    image_url: [],
  },
];

vi.mock('@hooks/useFetch', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@hooks/useFetch')>();
  return {
    ...actual,
    default: (url: string, ...rest: unknown[]) =>
      url === '/landing-pages/'
        ? { data: { data: { results: landingPages } }, isLoading: false }
        : // @ts-expect-error forwarding the remaining arguments unchanged
          actual.default(url, ...rest),
  };
});

describe('Home Page', () => {
  const renderHomePage = () => {
    render(
      <TestProvider>
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </TestProvider>,
    );
  };

  test('renders the platform introduction', async () => {
    renderHomePage();
    expect(
      await screen.findByText('The Integrated Research Ethics Review Platform'),
    ).toBeInTheDocument();
  });

  test('uses the banner button text from the CMS', async () => {
    renderHomePage();
    expect(await screen.findByText('Browse the registry')).toBeInTheDocument();
  });

  test('renders objectives from the CMS', async () => {
    renderHomePage();
    expect(await screen.findByText('Faster reviews')).toBeInTheDocument();
    expect(
      screen.getByText('Shorter turnaround for ethics reviews.'),
    ).toBeInTheDocument();
  });

  test('renders supported research endeavours from the CMS', async () => {
    renderHomePage();
    expect(await screen.findByText('Registered studies')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });
});
