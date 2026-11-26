// OldProtocolFiles.test.tsx
import { TestProvider } from '@/tests/component/TestProvider';
import OldProtocolFiles from '@pages/auth/protocols/forms/components/supportingDocuments/components/OldProtocolFiles';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';

// Mock ProtocolFile completely to avoid date-fns errors
vi.mock(
  '@pages/auth/protocols/forms/components/supportingDocuments/components/ProtocolFile',
  () => ({
    __esModule: true,
    default: () => <div data-testid="protocol-file">ProtocolFile</div>,
  }),
);
describe('OldProtocolFiles', () => {
  const mockFiles = [
    {
      original_name: 'doc1.pdf',
      version: '1.0',
      renamed_name: 'doc1_v1.pdf',
      url: '/files/1',
      id: '1',
    },
    {
      original_name: 'doc2.pdf',
      version: '2.0',
      renamed_name: 'doc2_v2.pdf',
      url: '/files/2',
      id: '2',
    },
  ] as unknown as ComponentProps<typeof OldProtocolFiles>['files'];
  describe('Rendering', () => {
    test('renders nothing when files array is empty', () => {
      render(
        <TestProvider>
          <OldProtocolFiles files={[]} />
        </TestProvider>,
      );

      // Check that no protocol-file elements are rendered
      expect(screen.queryByTestId('protocol-file')).not.toBeInTheDocument();
    });

    test('renders ProtocolFile components when files exist', () => {
      render(
        <TestProvider>
          <OldProtocolFiles files={mockFiles} />
        </TestProvider>,
      );
      expect(screen.getAllByTestId('protocol-file')).toHaveLength(2);
    });
  });

  describe('Edge Cases', () => {
    test('handles single file', () => {
      render(
        <TestProvider>
          <OldProtocolFiles files={[mockFiles[0]]} />
        </TestProvider>,
      );
      expect(screen.getAllByTestId('protocol-file')).toHaveLength(1);
    });

    test('handles many files', () => {
      const manyFiles = Array(10).fill(mockFiles[0]);
      render(
        <TestProvider>
          <OldProtocolFiles files={manyFiles} />
        </TestProvider>,
      );
      expect(screen.getAllByTestId('protocol-file')).toHaveLength(10);
    });
  });
});
