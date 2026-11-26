import {
  Avatar,
  Badge,
  Box,
  Divider,
  Flex,
  Group,
  rem,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { IconArrowRight, IconCalendar } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

interface postschema {
  user?: string;
  id?: number;
  title: string;
  tag: string;
  content: string;
  created_date: string;
  start_date: Date;
  showLink?: boolean;
  profile_image: string;
}

const Post = ({
  title,
  tag,
  content,
  id,
  user,
  start_date,
  profile_image,
  showLink = true,
}: postschema) => {
  const navigate = useNavigate();
  const dateFormat = import.meta.env.VITE_DATE_FORMAT;
  const handleClick = () => {
    const basePath = showLink
      ? '/auth/news-announcements/'
      : '/news-announcements/';
    navigate(`${basePath}${id}/detail${showLink ? '-page' : ''}`);
  };

  return (
    <Box
      maw={1000} // Changed miw to maw (max-width instead of min-width)
      w="100%" // Add full width
      mt={rem(32)}
      onClick={handleClick}
      className="cursor-pointer"
      data-testid="post-container"
      px={{ base: 'md', sm: 0 }} // Add padding on mobile
    >
      <Flex
        gap={{ base: 16, sm: 32 }}
        align="flex-start"
        justify="center"
        direction={{ base: 'column', sm: 'row' }} // Stack on mobile
      >
        {/* Date Section */}
        <Group gap={rem(2)} align="center" justify="start">
          <ThemeIcon c="dimmed" variant="transparent">
            <IconCalendar size={20} />
          </ThemeIcon>
          <Text fz="body_s" fw={500} c="dimmed">
            {start_date ? dayjs(start_date).format(dateFormat) : 'N/A'}
          </Text>
        </Group>

        {/* Content Section */}
        <Stack gap={rem(8)} style={{ flex: 1, maxWidth: 800 }}>
          {/* Title and Tag */}
          <Group gap={10}>
            <Text fz="body_l" fw={500} data-testid="post-title">
              {title}
            </Text>
            {tag && (
              <Badge
                radius="xs"
                color="gray.1"
                c="gray.7"
                px={rem(4)}
                fw={400}
                style={{ textTransform: 'capitalize' }}
                data-testid="post-tag"
              >
                {tag}
              </Badge>
            )}
          </Group>

          {/* User Info */}
          <Group gap={rem(8)} align="center">
            <Avatar
              size="sm"
              src={profile_image}
              name={user}
              data-testid="post-avatar"
            />
            <Text fz="caption_l">{user}</Text>
          </Group>

          {/* Content Preview */}
          <Box
            maw={rem(552)} // Changed w to maw
            w="100%" // Add full width
            fz="body_s"
            fw={400}
            c="dimmed"
            className={'line-clamp-5'}
            dangerouslySetInnerHTML={{ __html: content }}
            data-testid="post-content"
          />

          {/* Read More Section */}
          <Group gap={rem(8)}>
            <Text
              variant="transparent"
              fz="body_s"
              fw={500}
              c="blue.7"
              className="hover:underline"
              data-testid="post-readmore"
            >
              Read more
            </Text>
            <IconArrowRight color="gray" size={24} />
          </Group>

          <Divider mt={rem(16)} />
        </Stack>
      </Flex>
    </Box>
  );
};

export default Post;
