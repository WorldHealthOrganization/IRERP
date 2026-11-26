import { TestProvider } from '@/tests/component/TestProvider';
import SupportingDocumentsForm from '@pages/auth/protocols/forms/supportingDocumentsForms';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { vi } from 'vitest';

vi.mock('@pages/auth/protocols/forms/components/supportingDocuments', () => ({
  __esModule: true,
  default: () => (
    <div data-testid="supporting-documents-fields">
      SupportingDocumentsFields
    </div>
  ),
}));

const mockUseInitializeComments = { isLoading: false };
vi.mock('@hooks/comments/useInitializeComments', () => ({
  useInitializeComments: vi.fn(() => mockUseInitializeComments),
}));

const mockUseProtocolId = vi.fn();
vi.mock('@pages/auth/protocols/hooks/useProtocolId', () => ({
  __esModule: true,
  default: (...args: any[]) => mockUseProtocolId(...args),
}));

function renderWithRouter() {
  const router = createMemoryRouter(
    [{ path: '/', element: <SupportingDocumentsForm /> }],
    { initialEntries: ['/'] },
  );

  return render(
    <TestProvider>
      <RouterProvider router={router} />
    </TestProvider>,
  );
}

describe('SupportingDocumentsForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseInitializeComments.isLoading = false;
  });

  it('renders SupportingDocumentsFields and calls useProtocolId', () => {
    renderWithRouter();

    expect(
      screen.getByTestId('supporting-documents-fields'),
    ).toBeInTheDocument();
    expect(mockUseProtocolId).toHaveBeenCalledTimes(1);
    expect(mockUseProtocolId).toHaveBeenCalledWith(
      'supporting_documents.protocol',
    );
  });

  it('still renders when comments are initializing (isLoading=true)', () => {
    mockUseInitializeComments.isLoading = true;

    renderWithRouter();

    expect(
      screen.getByTestId('supporting-documents-fields'),
    ).toBeInTheDocument();

    expect(mockUseProtocolId).toHaveBeenCalledWith(
      'supporting_documents.protocol',
    );
  });
});
