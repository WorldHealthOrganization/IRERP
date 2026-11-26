import { expect } from 'vitest';
import { CONSTANTS } from '../../../constants';

describe('Constants', () => {
  test('should have correct default page size and index', () => {
    expect(CONSTANTS.__DEFAULT_PAGE_INDEX__).toBe(0);
    expect(CONSTANTS.__DEFAULT_PAGE_SIZE__).toBe(20);
  });
  it('should contain all required IRC roles', () => {
    const roles = CONSTANTS.__IRC_ROLES__;
    expect(roles.length).toBe(4);
    expect(roles.map((r) => r.value)).toEqual([
      'admin',
      'chairman',
      'member',
      'secretary',
    ]);
  });
  it('IRC roles should be ordered properly by `order`', () => {
    const sorted = [...CONSTANTS.__IRC_ROLES__].sort(
      (a, b) => a.order - b.order,
    );
    expect(sorted[0].value).toBe('chairman');
    expect(sorted[2].value).toBe('secretary');
    expect(sorted[3].value).toBe('member');
  });
  it('should include only valid file extensions', () => {
    const allExtensions = [
      ...CONSTANTS.___ACCEPTED_FILE_EXTENSIONS__,
      ...CONSTANTS.___ACCEPTED_IMAGE_EXTENSIONS__,
      ...CONSTANTS.___ACCEPTED_WORD_FILE_EXTENSIONS__,
      ...CONSTANTS.___ACCEPTED_PDF_FILE_EXTENSIONS__,
      ...CONSTANTS.___ACCEPTED_VIDEO_EXTENSIONS__,
    ];

    allExtensions.forEach((ext) => {
      expect(ext.startsWith('.')).toBe(true);
      expect(ext.length).toBeGreaterThan(1);
    });
  });

  it('should have correct app token keys', () => {
    expect(CONSTANTS.__APP__.tokenKey).toBe('irerp_access');
    expect(CONSTANTS.__APP__.refreshTokenKey).toBe('irerp_refresh');
  });
});
