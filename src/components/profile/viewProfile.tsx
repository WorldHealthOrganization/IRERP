import {
  Avatar,
  AvatarProps,
  Group,
  GroupProps,
  Stack,
  Text,
  TextProps,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import React, { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

type ProfileAvatarProps = {
  src?: string;
  alt?: string;
  name?: string; // For initials fallback
  userId: ID;
  redirectPath?: string; // default = /auth/user/profile?id=
  size?: number | string;
  radius?: number | string;
  children?: React.ReactNode; // fallback if no image
  mode?: 'redirect' | 'modal';
  onOpenModal?: (userId: string | number) => void;
  // withTooltip?: boolean;
  avatarProps?: AvatarProps;
  detailsSlot?: React.ReactNode;
  disabled?: boolean;
  additionalNameElement?: ReactNode;
  nameContainerProps?: GroupProps;
  textProps?: TextProps;
  color?: string;
};

const getInitials = (name?: string) => {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
};

const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  src,
  alt,
  name,
  userId,
  redirectPath = '/auth/user/profile',
  size = 40,
  detailsSlot,
  radius = 'xl',
  children,
  mode = 'redirect',
  onOpenModal,
  avatarProps,
  disabled = false,
  additionalNameElement,
  nameContainerProps,
  textProps,
  color = 'blue',
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (mode === 'redirect') {
      modals.closeAll();
      navigate(`${redirectPath}?id=${userId}`);
    } else if (mode === 'modal' && onOpenModal) {
      onOpenModal(userId as ID);
    }
  };

  return (
    <Group
      data-testid="profile-avatar-wrapper"
      gap="xs"
      wrap="nowrap"
      onClick={() => !disabled && handleClick()}
      style={{ cursor: 'pointer' }}
      miw={180}
    >
      <Avatar
        data-testid="profile-avatar"
        name={getInitials(name)}
        src={src}
        alt={alt}
        radius={radius}
        size={size}
        {...avatarProps}
        color={color}
      >
        {children}
      </Avatar>
      <Stack gap={2}>
        <Group
          data-testid="profile-avatar-name-container"
          {...nameContainerProps}
        >
          <Text
            size={textProps?.size ?? 'caption_l'}
            fw={textProps?.fw ?? 500}
            c={textProps?.c ?? 'gray.12'}
            {...textProps}
          >
            {name}
          </Text>
          {additionalNameElement}
        </Group>

        {detailsSlot && (
          <div data-testid="profile-avatar-details">{detailsSlot}</div>
        )}
      </Stack>
    </Group>
  );
};

export default ProfileAvatar;
