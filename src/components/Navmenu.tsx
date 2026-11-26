import {
  NavLink as MantineNavLink,
  NavLinkProps as MantineNavLinkProps,
} from '@mantine/core';
import { NavLink } from 'react-router-dom';
interface NavLinkProps extends MantineNavLinkProps {
  variant?: string;
  icon?: React.ReactNode;
  path: string;
  label: string | React.ReactNode;
  rightSection?: React.ReactNode;
}
export default function Navmenu({
  icon,
  path,
  label,
  rightSection,
  variant,
  classNames = {},
  disabled = false,
}: NavLinkProps) {
  return (
    <MantineNavLink
      variant={variant}
      component={NavLink}
      to={path}
      leftSection={icon}
      rightSection={rightSection}
      label={label}
      fz="caption_l"
      fw={500}
      classNames={{
        ...classNames,
        root: [
          'rounded-[var(--mantine-radius-md)]',
          ('root' in classNames && classNames?.root) || '',
        ].join(' '),
        label: [
          '!text-[length:var(--mantine-font-size-md)] ',
          ('label' in classNames && classNames?.label) || '',
        ].join(' '),
      }}
      disabled={disabled}
    />
  );
}
