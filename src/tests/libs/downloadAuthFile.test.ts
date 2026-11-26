import cax from '@libs/cax';
import downloadAuthFile from '@libs/downloadAuthFile';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

vi.mock('@libs/cax', () => ({
  default: vi.fn(),
}));

describe('downloadAuthFile', () => {
  const get = vi.fn();
  const popup = {
    close: vi.fn(),
    document: document.implementation.createHTMLDocument(),
    addEventListener: vi.fn(),
    location: { href: '' },
    opener: window as Window | null,
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    popup.document = document.implementation.createHTMLDocument();
    popup.location.href = '';
    popup.opener = window;
    (cax as unknown as Mock).mockReturnValue({ get } as unknown as ReturnType<
      typeof cax
    >);
    get.mockResolvedValue({
      data: new Blob(['file'], { type: 'application/pdf' }),
    });
    (vi.spyOn(window, 'open') as unknown as Mock).mockReturnValue(
      popup as unknown as Window,
    );
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:preview'),
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
    });
    (vi.spyOn(window, 'setTimeout') as unknown as Mock).mockReturnValue(1);
  });

  it('previews PDFs with an explicit download action', async () => {
    await downloadAuthFile('/uploads/document.pdf');

    expect(window.open).toHaveBeenCalledWith('', '_blank');
    expect(popup.opener).toBeNull();
    expect(popup.location.href).toBe('');
    expect(popup.document.querySelector('iframe')?.getAttribute('src')).toBe(
      'blob:preview',
    );
    expect(popup.document.querySelector('a')?.getAttribute('download')).toBe(
      'document.pdf',
    );
  });

  it('keeps explicit export actions as downloads', async () => {
    const click = vi.fn();
    (vi.spyOn(document, 'createElement') as unknown as Mock).mockReturnValue({
      click,
      href: '',
      download: '',
    } as unknown as HTMLAnchorElement);

    await downloadAuthFile('/exports/report.xlsx', 'download');

    expect(window.open).not.toHaveBeenCalled();
    expect(click).toHaveBeenCalledOnce();
  });

  it('renders images with an explicit download action', async () => {
    get.mockResolvedValue({
      data: new Blob(['image'], { type: 'image/png' }),
    });

    await downloadAuthFile(
      '/uploads/generated-file-id',
      'preview',
      'government-id.png',
    );

    const image = popup.document.querySelector('img');
    const downloadLink = popup.document.querySelector('a');
    expect(popup.location.href).toBe('');
    expect(image?.getAttribute('src')).toBe('blob:preview');
    expect(downloadLink?.getAttribute('href')).toBe('blob:preview');
    expect(downloadLink?.getAttribute('download')).toBe('government-id.png');
    expect(downloadLink?.textContent).toBe('Download');
  });

  it('renders videos with playback controls and download action', async () => {
    get.mockResolvedValue({
      data: new Blob(['video'], { type: 'video/mp4' }),
    });

    await downloadAuthFile('/uploads/video.mp4');

    expect(
      popup.document.querySelector('video')?.hasAttribute('controls'),
    ).toBe(true);
    expect(popup.document.querySelector('a')?.getAttribute('download')).toBe(
      'video.mp4',
    );
  });
});
