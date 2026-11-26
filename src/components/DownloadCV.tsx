import { IResponse } from '@/interface/api.interface';
import useFetch from '@hooks/useFetch';
import downloadAuthFile from '@libs/downloadAuthFile';
import { ReactNode } from 'react';

export interface DownloadComponentProps {
  onClick: () => void;
  loading: boolean;
}

export default function DownloadCV({
  children: Component,
  userId,
}: {
  children: (props: DownloadComponentProps) => ReactNode;
  userId?: ID;
}) {
  const downloadCVData = useFetch<'get', IResponse<{ resume: string }>>(
    `/profiles/resume${userId ? '?profile=' + userId : '/'}`,
    'get',
  );

  const resumeUrl = downloadCVData.data?.data.resume;

  return (
    <Component
      onClick={() => {
        if (resumeUrl) {
          downloadAuthFile(resumeUrl);
        }
      }}
      loading={downloadCVData.isLoading}
    />
  );
}
