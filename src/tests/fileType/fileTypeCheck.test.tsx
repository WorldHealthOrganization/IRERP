import {
  getVideoMimeType,
  isDocument,
  isImage,
  isVideo,
} from '@components/Form/FileInput/utils/checkFileType';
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

describe('file type checks', () => {
  describe('isImage', () => {
    test('should return true for .jpg file', () => {
      expect(isImage('sample.JPG')).toBe(true);
    });

    test('should return true for .svg file', () => {
      expect(isImage('icon.SVG')).toBe(true);
    });

    test('should return false for .pdf file', () => {
      expect(isImage('document.pdf')).toBe(false);
    });
  });

  describe('isVideo', () => {
    test('should return true for .mp4 file', () => {
      expect(isVideo('clip.MP4')).toBe(true);
    });

    test('should return true for .webm file', () => {
      expect(isVideo('movie.webm')).toBe(true);
    });

    test('should support URLs with query parameters', () => {
      expect(isVideo('movie.mov?token=123')).toBe(true);
      expect(getVideoMimeType('movie.mov?token=123')).toBe('video/quicktime');
      expect(getVideoMimeType('movie.webm')).toBe('video/webm');
    });

    test('should return false for .jpeg file', () => {
      expect(isVideo('picture.jpeg')).toBe(false);
    });
  });

  describe('isDocument', () => {
    test('should return true for .docx file', () => {
      expect(isDocument('resume.DOCX')).toBe(true);
    });

    test('should return true for .pdf file', () => {
      expect(isDocument('file.PDF')).toBe(true);
    });

    test('should return false for .gif file', () => {
      expect(isDocument('animation.gif')).toBe(false);
    });
  });
});
