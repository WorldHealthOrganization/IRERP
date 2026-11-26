import cax from '@libs/cax';
import {
  Avatar,
  AvatarProps,
  Image,
  ImageProps,
  rem,
  Skeleton,
} from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import React, { memo, useCallback, useEffect, useState } from 'react';

type BaseProtectedImageProps = {
  type?: 'avatar' | 'image' | 'video';
};

type ProtectedAvatarProps = BaseProtectedImageProps &
  AvatarProps & { type: 'avatar' };
type ProtectedImageOnlyProps = BaseProtectedImageProps &
  ImageProps &
  Omit<React.ComponentPropsWithoutRef<'img'>, 'src'> & { type?: 'image' };

type ProtectedVideoProps = BaseProtectedImageProps &
  React.ComponentPropsWithoutRef<'video'> & { type: 'video'; accept: string };

export type ProtectedImageProps =
  ProtectedAvatarProps | ProtectedImageOnlyProps | ProtectedVideoProps;

const ProtectedImage = ({
  src,
  type = 'image',
  ...rest
}: ProtectedImageProps) => {
  const [token] = useLocalStorage({
    key: __APP__.tokenKey,
    serialize: (value: string) => value,
  });
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchImage = useCallback(async () => {
    try {
      setLoading(true);
      if (token && src) {
        const response = await cax(token, { baseURL: '' }).get(src, {
          responseType: 'blob',
        });
        const url = URL.createObjectURL(response?.data as Blob);
        setBlobUrl(url);
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error('Image Fetch Error', error);
    } finally {
      setLoading(false);
    }
  }, [src, token]);

  useEffect(() => {
    fetchImage();
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
        setBlobUrl(null);
      }
    };
  }, [fetchImage]);

  const size =
    'height' in rest
      ? rest.height
      : 'h' in rest
        ? rest.h
        : type === 'avatar' && 'size' in rest
          ? rest.size
          : rem(64);

  const radius = type === 'avatar' && 'radius' in rest ? rest.radius : 'xl';

  if (loading) return <Skeleton h={size} w={size} radius={radius} />;

  if (!blobUrl && type !== 'avatar') return null;

  switch (type) {
    case 'avatar':
      return <Avatar src={blobUrl} {...(rest as AvatarProps)} />;
    case 'image':
      return <Image src={blobUrl} {...(rest as ImageProps)} />;
    case 'video':
      return (
        <video {...(rest as React.ComponentPropsWithoutRef<'video'>)}>
          <source
            src={blobUrl as string}
            type={(rest as ProtectedVideoProps).accept}
          />
        </video>
      );
  }
};

export default memo(ProtectedImage);
