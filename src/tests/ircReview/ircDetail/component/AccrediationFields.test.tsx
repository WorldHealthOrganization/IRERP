import { TestProvider } from '@/tests/component/TestProvider';
import { type IrcDetailsType } from '@/validations/irc.validation';
import * as fetchHook from '@hooks/useFetch';
import { useForm } from '@mantine/form';
import AccrediationFields from '@pages/auth/ircRegister/IrcDetails/accrediationFields';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useParams } from 'react-router-dom';
import { vi, type Mock } from 'vitest';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
vi.mock('react-router-dom', async () => {
  const actual =
    await vi.importActual<typeof import('react-router-dom')>(
      'react-router-dom',
    );
  return {
    ...actual,
    useParams: vi.fn(),
  };
});

describe('AccrediationFields', () => {
  const mockRemoveAgencyFields = vi.fn();

  const MockWrapper = ({
    index = 0,
    isRemovable = true,
    selectedAgency = '',
  }: {
    index?: number;
    isRemovable?: boolean;
    selectedAgency?: string;
  }) => {
    const form = useForm<IrcDetailsType>({
      initialValues: {
        accrediations: [
          {
            accrediting_agency: selectedAgency,
            year: '',
          },
        ],
      } as unknown as IrcDetailsType,
    });

    (useParams as any).mockReturnValue({ type: 'edit' });

    (vi.spyOn(fetchHook, 'default') as unknown as Mock).mockReturnValue({
      data: {
        data: {
          results: [
            { id: 1, name: 'NHRC' },
            { id: 2, name: 'WHO' },
            { id: 3, name: 'MOHP' },
          ],
        },
      },
    } as any);

    return (
      <TestProvider>
        <MemoryRouter>
          <AccrediationFields
            index={index}
            form={form}
            isRemovable={isRemovable}
            removeAgencyFields={mockRemoveAgencyFields}
          />
        </MemoryRouter>
      </TestProvider>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders all fields', () => {
    render(<MockWrapper />);
    expect(
      screen.getByPlaceholderText('e.g., NHRC(Nepal Health Research Council)'),
    ).toBeInTheDocument();
    expect(screen.getByText('Year of Accrediation')).toBeInTheDocument();
  });

  it('calls removeAgencyFields on icon click', () => {
    render(<MockWrapper />);
    const btn = screen.getByRole('button');
    fireEvent.click(btn);
    expect(mockRemoveAgencyFields).toHaveBeenCalledWith(0);
  });

  it('does not show remove icon when isRemovable is false', () => {
    render(<MockWrapper isRemovable={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  // it('does not show remove icon when disabled is true', () => {
  //   render(<MockWrapper disabled />);
  //   expect(screen.queryByRole('button')).not.toBeInTheDocument();
  // });

  it('shows selected agency even when already selected in other entries', () => {
    render(<MockWrapper selectedAgency="2" />);
    expect(
      screen.getByPlaceholderText('e.g., NHRC(Nepal Health Research Council)'),
    ).toBeInTheDocument();
  });
});
