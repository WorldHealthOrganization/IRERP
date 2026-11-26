// AssignedIrcFields.test.tsx - Minimal version
import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { TestProvider } from '@/tests/component/TestProvider';
import AssignedIrcFields from '@pages/auth/protocols/forms/components/protocolRoutingSummaryComponents/AssignedIrcFields';

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useParams: vi.fn(() => ({ id: '123' })),
}));

vi.mock('@hooks/useFetch', () => ({
  default: vi.fn(() => ({
    data: {
      data: {
        ircs: [{ id: 1, name: 'Test IRC' }],
        reason: 'Test reason',
      },
    },
  })),
}));

vi.mock('@hooks/useTranslation', () => ({
  default: () => ({ t: (key: string) => key }),
}));

vi.mock('@pages/auth/protocols/contexts/protocolFormContext', () => ({
  default: {
    useProtocolFormContext: vi.fn(() => ({
      getInputProps: vi.fn(),
    })),
  },
}));

vi.mock('@components/Translation', () => ({
  default: ({ tkey }: { tkey: string }) => <span>{tkey}</span>,
}));

vi.mock('@components/Form/ReduxFormField', () => ({
  default: () => <div>IRC Field</div>,
}));

describe('AssignedIrcFields', () => {
  test('renders without crashing', () => {
    render(
      <TestProvider>
        <AssignedIrcFields />
      </TestProvider>,
    );

    expect(
      screen.getByText(
        'protocols.steps.protocolRoutingSummary.alertText.title',
      ),
    ).toBeInTheDocument();
  });

  test('displays API reason text', () => {
    render(
      <TestProvider>
        <AssignedIrcFields />
      </TestProvider>,
    );

    expect(screen.getByText('Test reason')).toBeInTheDocument();
  });
});
