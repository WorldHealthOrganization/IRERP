import { getCustomErrorMessage } from '@components/Form/FileInput/utils/fileUploadError';
import { vi } from 'vitest';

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

describe('getCustomErrorMessage function', () => {
  const fileName = 'demo.png';

  test('file-invalid-type message with accept types', () => {
    const props: Parameters<typeof getCustomErrorMessage>[2] = {
      accept: ['.png', '.pdf'], // Corrected here
    };

    const message = getCustomErrorMessage(fileName, 'file-invalid-type', props);

    expect(message).toBe(
      'The file "demo.png" is not an accepted file type. Please upload one of: png, pdf.',
    );
  });
});
