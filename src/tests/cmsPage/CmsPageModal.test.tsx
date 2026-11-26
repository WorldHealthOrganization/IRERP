// tests/pages/CmsPage.test.tsx
import useFetch from '@hooks/useFetch';
import { modals } from '@mantine/modals';
import CmsPage from '@pages/auth/settings/cmsPages';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { TestProvider } from '../component/TestProvider';
global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(),
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@mantine/modals', async () => {
  const actual =
    await vi.importActual<typeof import('@mantine/modals')>('@mantine/modals');
  return {
    ...actual,
    modals: {
      open: vi.fn(),
      openContextModal: vi.fn(),
    },
  };
});

vi.mock('@/layouts/auth/auth.layout', () => ({
  default: () => null,
  useAuthLayout: vi.fn(),
}));

vi.mock('@pages/platformConfig/cmsPage/cmsPageModal', () => ({
  default: () => <div>Mocked CMS Modal</div>,
}));

vi.mock('@components/List/Actions', () => ({
  default: ({ actions }: any) => (
    <div>
      {actions.map((action: any) => (
        <button key={action.id} onClick={action.onClick}>
          {action.tooltip}
        </button>
      ))}
    </div>
  ),
}));

const mockUseFetch = useFetch as unknown as ReturnType<typeof vi.fn>;

describe('<CmsPage />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <TestProvider>
        <MemoryRouter>
          <CmsPage />
        </MemoryRouter>
      </TestProvider>,
    );

  it('renders CMS table and add button', () => {
    mockUseFetch.mockReturnValueOnce({
      isLoading: false,
      data: {
        data: {
          results: [
            {
              id: '1',
              title: 'Privacy Policy',
              page_type: 'privacy_policy',
            },
          ],
        },
      },
    });

    renderComponent();

    expect(screen.getByText('cmsPage.button')).toBeInTheDocument();
    // expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    // expect(screen.getAllByText('Privacy Policy')).toBeVisible();
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('opens modal on Add New button click', () => {
    mockUseFetch.mockReturnValueOnce({
      isLoading: false,
      data: {
        data: {
          results: [],
        },
      },
    });

    renderComponent();
    const addBtn = screen.getByText('cmsPage.button');
    fireEvent.click(addBtn);

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'cms_modal',
        size: 'lg',
        centered: true,
        withCloseButton: false,
      }),
    );
  });

  it('triggers edit modal on Edit button click', () => {
    mockUseFetch.mockReturnValueOnce({
      isLoading: false,
      data: {
        data: {
          results: [
            {
              id: '123',
              title: 'Terms of Use',
              page_type: 'terms_of_use',
            },
          ],
        },
      },
    });

    renderComponent();
    fireEvent.click(screen.getByText('Edit'));

    expect(modals.open).toHaveBeenCalledWith(
      expect.objectContaining({
        modalId: 'cms_modal',
        centered: true,
        size: 'lg',
      }),
    );
  });

  it('triggers delete confirmation modal on Delete button click', () => {
    mockUseFetch.mockReturnValueOnce({
      isLoading: false,
      data: {
        data: {
          results: [
            {
              id: '999',
              title: 'Help',
              page_type: 'help_page',
            },
          ],
        },
      },
    });

    renderComponent();
    fireEvent.click(screen.getByText('Delete'));

    expect(modals.openContextModal).toHaveBeenCalledWith(
      expect.objectContaining({
        modal: 'delete',
        centered: true,
        innerProps: expect.objectContaining({
          id: '999',
          title: 'cmsPage.delete.title',
          desc: 'cmsPage.delete.desc',
        }),
      }),
    );
  });
});
