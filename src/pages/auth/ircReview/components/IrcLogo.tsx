import { IRC } from '@/interface/irc.interface';
import useFetch from '@hooks/useFetch';
import queryClient from '@libs/queryClient';
import {
  ActionIcon,
  Avatar,
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  FileButton,
  getRadius,
  Indicator,
  MantineRadius,
  rem,
  Stack,
  StylesApiProps,
  Text,
  useMantineTheme,
  useProps,
  useStyles,
} from '@mantine/core';
import { Dropzone } from '@mantine/dropzone';
import { notifications } from '@mantine/notifications';
import { IconCamera, IconCloudUpload } from '@tabler/icons-react';
import { useRolePermission } from '@utils/rolePermissions';
import toastError from '@utils/toastError';
import upload, { UploadResponse } from '@utils/uploadFile';
import { useState } from 'react';

export type IrcLogoStylesNames = 'root' | 'preview' | 'dropzone';

export interface IrcLogoProps
  extends BoxProps, StylesApiProps<IrcLogoFactory>, ElementProps<'div'> {
  irc: IRC;
  radius?: MantineRadius;
}

export type IrcLogoFactory = Factory<{
  props: IrcLogoProps;
  ref: HTMLDivElement;
  stylesNames: IrcLogoStylesNames;
}>;

const defaultProps = { radius: 'md' } satisfies Partial<IrcLogoProps>;

const varsResolver = createVarsResolver<IrcLogoFactory>(
  (_theme, { radius }) => ({
    root: { '--logo-radius': getRadius(radius) },
  }),
);

export const IrcLogo = factory<IrcLogoFactory>((_props, ref) => {
  const props = useProps('IrcLogo', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    irc,
    radius,
    ...others
  } = props;

  const theme = useMantineTheme();
  const [uploading, setUploading] = useState(false);
  const { checkPermission } = useRolePermission({
    ircId: irc.id,
  });

  const canEdit = checkPermission(['admin', 'secretary_admin']);

  const getStyles = useStyles<IrcLogoFactory>({
    name: 'IrcLogo',
    classes: { root: '', preview: '', dropzone: '' },
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
  });

  const ircMutation = useFetch<'patch', { irc_logo: ID[] | null }, IRC>(
    `/irc/${irc.id}/`,
    'patch',
    {
      onSuccess: () => {
        notifications.show({
          title: 'Success',
          message: 'Logo updated successfully',
          color: 'green',
        });
        queryClient.invalidateQueries({ queryKey: [`/irc/${irc.id}`] });
      },
      onError: (err) => {
        if (err?.error) toastError(err.error);
      },
    },
  );

  const handleUpdate = (files: File[]) => {
    if (files.length === 0) return;
    upload(files, {
      multiple: false,
      setLoading: setUploading,
      isProtected: false,
      onChange: (logo) => {
        if (logo && !Array.isArray(logo)) {
          ircMutation.mutate({ irc_logo: [(logo as UploadResponse).id] });
        }
      },
    });
  };

  const logoUrl = irc?.irc_logo?.[0]?.file;
  const hasLogo = !!logoUrl;

  if (hasLogo) {
    return (
      <Box ref={ref} {...getStyles('root')} {...others}>
        <Indicator
          inline
          size={rem(28)}
          offset={7}
          position="bottom-end"
          color="blue"
          withBorder
          disabled={!canEdit}
          label={
            <FileButton
              onChange={(file) => file && handleUpdate([file])}
              accept="image/*"
              disabled={uploading || ircMutation.isPending}
            >
              {(props) => (
                <ActionIcon
                  {...props}
                  variant="filled"
                  radius="xl"
                  size="sm"
                  loading={uploading || ircMutation.isPending}
                >
                  <IconCamera size={rem(14)} />
                </ActionIcon>
              )}
            </FileButton>
          }
        >
          <Avatar
            src={logoUrl}
            size={rem(100)}
            radius={radius}
            {...getStyles('preview')}
            styles={{
              placeholder: {
                border: `1px dashed ${theme.colors.gray[3]}`,
                backgroundColor: theme.colors.gray[0],
              },
            }}
          />
        </Indicator>
      </Box>
    );
  }

  return (
    <Box ref={ref} {...getStyles('root')} {...others}>
      <Dropzone
        onDrop={handleUpdate}
        maxFiles={1}
        accept={{
          'image/*': [...___ACCEPTED_IMAGE_EXTENSIONS__],
        }}
        loading={uploading || ircMutation.isPending}
        disabled={!canEdit}
        p={0}
        styles={{
          root: {
            width: rem(120),
            height: rem(120),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1px dashed ${theme.colors.gray[4]}`,
            backgroundColor: theme.colors.gray[0],
            borderRadius: getRadius(radius),
            overflow: 'hidden',
            cursor: canEdit ? 'pointer' : 'default',
          },
        }}
      >
        <Stack align="center" gap={rem(2)} style={{ pointerEvents: 'none' }}>
          <IconCloudUpload size={rem(28)} color={theme.colors.gray[4]} />
          <Text fz={10} c="dimmed" ta="center" px={4} lh={1.2}>
            Drag & Drop or Click to upload
          </Text>
        </Stack>
      </Dropzone>
    </Box>
  );
});

IrcLogo.displayName = '@irerp/IrcLogo';

export default IrcLogo;
