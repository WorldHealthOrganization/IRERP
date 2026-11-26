// Mantine Dropzone accepts a MIME map or a list of MIME types/extensions
export type AcceptType = Record<string, string[]> | string[] | string;

function getAcceptedTypesLabel(accept?: AcceptType): string {
  if (!accept) return '';

  if (typeof accept === 'string')
    return accept
      .split(',')
      .map((ext) => ext.replace('.', ''))
      .join(', ');

  return Object.values(accept)
    .flat()
    .map((ext) => ext.replace('.', ''))
    .join(', ');
}

export const getCustomErrorMessage = (
  fileName: string,
  code: string,
  fileOptions: {
    maxSize?: number;
    maxFiles?: number;
    accept?: AcceptType;
  },
) => {
  const messages: Record<string, string> = {
    'file-too-large': `The file "${fileName}" is too large. Maximum allowed size is ${fileOptions?.maxSize ? Math.floor(fileOptions.maxSize / 1000000) : 5}MB.`,
    'file-too-small': `The file "${fileName}" is too small. It does not meet the minimum size requirement.`,
    'too-many-files': `Too many files uploaded. Please upload no more than ${fileOptions?.maxFiles ?? 5} files.`,
    'file-invalid-type': `The file "${fileName}" is not an accepted file type. Please upload one of: ${getAcceptedTypesLabel(fileOptions?.accept as AcceptType)}.`,
    'file-not-accepted': `The file "${fileName}" is not accepted by the dropzone.`,
    'too-few-files': `Too few files uploaded. Please upload the required number of files.`,
  };

  return (
    messages[code] ||
    `The file "${fileName}" was rejected due to an unknown error.`
  );
};
