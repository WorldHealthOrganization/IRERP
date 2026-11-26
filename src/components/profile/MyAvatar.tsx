import { RootState } from '@/redux/store';
import { Avatar, AvatarProps } from '@mantine/core';
import { prettyJoin } from '@utils/stringUtils';
import { useSelector } from 'react-redux';

export type MyAvatarProps = {
  styleProps?: AvatarProps;
};
export default function MyAvatar({ styleProps }: MyAvatarProps) {
  const profileDetails = useSelector((state: RootState) => state.user.profile);
  const fullname =
    prettyJoin(
      profileDetails?.first_name,
      profileDetails?.middle_name as string,
      profileDetails?.last_name,
    ) || undefined;

  return (
    <Avatar
      name={fullname}
      size="sm"
      color="blue"
      {...styleProps}
      src={profileDetails?.image}
    />
  );
}
