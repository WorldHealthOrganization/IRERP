import { TestProvider } from '@/tests/component/TestProvider';
import { render, screen } from '@testing-library/react';
import { vi, type Mock } from 'vitest';

import { selectProtocol } from '@/redux/slices/protocol.slice';
import SupportingDocumentsFields from '@pages/auth/protocols/forms/components/supportingDocuments';
import { useSelector } from 'react-redux';

vi.mock('@components/Translation', () => ({
  __esModule: true,
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock(
  '@pages/auth/protocols/forms/components/supportingDocuments/RequiredSupplementaryDocumentFields.tsx',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="required-supplementary-documents">
        RequiredSupplementaryDocumentFields
      </div>
    ),
  }),
);

vi.mock(
  '@pages/auth/protocols/forms/components/supportingDocuments/ExtraDocumentFields',
  () => ({
    __esModule: true,
    default: () => (
      <div data-testid="extra-document-fields">ExtraDocumentFields</div>
    ),
  }),
);

vi.mock('@components/Form/ReduxFields/ReduxFormGroupField', () => ({
  __esModule: true,
  default: ({ children, label }: any) => (
    <div data-testid="redux-form-group-field">
      <div data-testid="redux-form-label">{label}</div>
      <div data-testid="redux-form-children">{children}</div>
    </div>
  ),
}));

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn(() => ({
      form: { supporting_documents: { some: 'value' } },
    })),
  };
});

const mockedUseSelector = useSelector as unknown as Mock;

describe('SupportingDocumentsFields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseSelector.mockReturnValue({
      form: { supporting_documents: { some: 'value' } },
    });
  });

  function renderComponent() {
    return render(
      <TestProvider>
        <SupportingDocumentsFields />
      </TestProvider>,
    );
  }

  it('renders title and description translations', () => {
    renderComponent();

    expect(
      screen.getByText('protocols.steps.supportingDocument.title'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('protocols.steps.supportingDocument.desc'),
    ).toBeInTheDocument();
  });

  it('renders ReduxFormGroupField and passes children', () => {
    renderComponent();

    expect(screen.getByTestId('redux-form-group-field')).toBeInTheDocument();
    expect(screen.getByTestId('redux-form-label')).toBeInTheDocument();
    expect(screen.getByTestId('redux-form-children')).toBeInTheDocument();
  });

  it('renders RequiredSupplementaryDocumentFields and ExtraDocumentFields', () => {
    renderComponent();

    expect(
      screen.getByTestId('required-supplementary-documents'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('extra-document-fields')).toBeInTheDocument();
  });

  it('reads supporting_documents from redux via selectProtocol', () => {
    renderComponent();

    expect(mockedUseSelector).toHaveBeenCalledWith(selectProtocol);
  });
});
