const normalizeFilePath = (file: string) =>
  file?.toLowerCase().split(/[?#]/, 1)[0];

export const isImage = (file: string) =>
  [
    ...___ACCEPTED_IMAGE_EXTENSIONS__,
    ...[
      '.gif',
      '.jfif',
      '.webp',
      '.bmp',
      '.tiff',
      '.tif',
      '.avif',
      '.bmp',
      '.ico',
    ],
  ].some((ext) => normalizeFilePath(file).endsWith(ext));

export const isVideo = (file: string) =>
  ___ACCEPTED_VIDEO_EXTENSIONS__.some((ext) =>
    normalizeFilePath(file).endsWith(ext),
  );

export const getVideoMimeType = (file: string) => {
  const normalizedFile = normalizeFilePath(file);
  if (normalizedFile.endsWith('.webm')) return 'video/webm';
  if (normalizedFile.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
};

export const isDocument = (file: string) =>
  ___ACCEPTED_FILE_EXTENSIONS__.some((ext) =>
    normalizeFilePath(file).endsWith(ext),
  );
