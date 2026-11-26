import { notifications } from '@mantine/notifications';
import trycatch from '@utils/trycatch';
import cax from './cax';

type FileAction = 'preview' | 'download';

const IMAGE_EXTENSIONS = [
  '.avif',
  '.bmp',
  '.gif',
  '.heic',
  '.ico',
  '.jpeg',
  '.jpg',
  '.png',
  '.svg',
  '.tif',
  '.tiff',
  '.webp',
];
const VIDEO_EXTENSIONS = ['.mov', '.mp4', '.webm'];
const PDF_EXTENSIONS = ['.pdf'];

function getFileName(url: string, contentDisposition?: string) {
  const dispositionFileName = contentDisposition
    ?.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i)?.[1]
    ?.trim();

  if (dispositionFileName) return decodeURIComponent(dispositionFileName);

  const pathname = new URL(url, window.location.origin).pathname;
  return decodeURIComponent(pathname.split('/').pop() || 'file');
}

function getPreviewType(blob: Blob, fileName: string) {
  const type = blob.type.toLowerCase();
  const normalizedFileName = fileName.toLowerCase();

  if (
    type.startsWith('image/') ||
    IMAGE_EXTENSIONS.some((extension) => normalizedFileName.endsWith(extension))
  ) {
    return 'image';
  }

  if (
    type.startsWith('video/') ||
    VIDEO_EXTENSIONS.some((extension) => normalizedFileName.endsWith(extension))
  ) {
    return 'video';
  }

  if (
    type === 'application/pdf' ||
    PDF_EXTENSIONS.some((extension) => normalizedFileName.endsWith(extension))
  ) {
    return 'pdf';
  }

  return null;
}

function openFilePreview(
  previewWindow: Window,
  blobUrl: string,
  fileName: string,
  previewType: 'image' | 'video' | 'pdf',
) {
  const previewDocument = previewWindow.document;
  previewDocument.title = fileName;

  const style = previewDocument.createElement('style');
  style.textContent = `
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: #111; color: #fff; font-family: sans-serif; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 16px; background: #222; }
    span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    a { flex: none; padding: 8px 14px; border-radius: 4px; background: #1971c2; color: #fff; text-decoration: none; }
    main { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 60px); padding: 16px; }
    img, video { max-width: 100%; max-height: calc(100vh - 92px); object-fit: contain; }
    iframe { width: 100%; height: calc(100vh - 92px); border: 0; background: #fff; }
  `;

  const header = previewDocument.createElement('header');
  const title = previewDocument.createElement('span');
  title.textContent = fileName;

  const downloadLink = previewDocument.createElement('a');
  downloadLink.href = blobUrl;
  downloadLink.download = fileName;
  downloadLink.textContent = 'Download';
  downloadLink.setAttribute('aria-label', `Download ${fileName}`);
  header.append(title, downloadLink);

  const main = previewDocument.createElement('main');
  const media = previewDocument.createElement(
    previewType === 'image'
      ? 'img'
      : previewType === 'video'
        ? 'video'
        : 'iframe',
  );
  media.src = blobUrl;
  if (media instanceof HTMLImageElement) media.alt = fileName;
  if (media instanceof HTMLVideoElement) media.controls = true;
  if (media instanceof HTMLIFrameElement) media.title = fileName;
  main.append(media);

  previewDocument.head.replaceChildren(style);
  previewDocument.body.replaceChildren(header, main);
}

export default async function downloadAuthFile(
  url: string,
  action: FileAction = 'preview',
  fileName?: string,
) {
  if (!url) return;
  const previewWindow = action === 'preview' ? window.open('', '_blank') : null;
  if (previewWindow) previewWindow.opener = null;
  const [response, error] = await trycatch(async () =>
    cax().get(url, { responseType: 'blob' }),
  );
  if (error) {
    previewWindow?.close();
    notifications.show({
      title: 'Something went wrong!',
      message: `Failed to ${action} file`,
    });
    return;
  }
  const blob = response?.data as Blob;
  const blobUrl = URL.createObjectURL(blob);
  const resolvedFileName =
    fileName || getFileName(url, response?.headers?.['content-disposition']);

  if (action === 'preview') {
    if (!previewWindow) {
      URL.revokeObjectURL(blobUrl);
      notifications.show({
        title: 'Preview blocked',
        message: 'Allow pop-ups to preview this file',
      });
      return;
    }

    const previewType = getPreviewType(blob, resolvedFileName);
    if (previewType) {
      openFilePreview(previewWindow, blobUrl, resolvedFileName, previewType);
      previewWindow.addEventListener(
        'beforeunload',
        () => URL.revokeObjectURL(blobUrl),
        { once: true },
      );
      return;
    }

    previewWindow.location.href = blobUrl;
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    return;
  }

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = resolvedFileName;
  link.click();
  URL.revokeObjectURL(blobUrl);
}
