import Translation from '@components/Translation';
import {
  ScrollAreaAutosize,
  Stack,
  Text,
  useMantineTheme,
} from '@mantine/core';
import { useRef, useState } from 'react';
export default function Publication({ publication }: { publication: unknown }) {
  const theme = useMantineTheme();
  const [showMore, setShowMore] = useState<boolean>(false);
  const publicationRef = useRef<HTMLDivElement>(null);

  return (
    <Stack gap={8}>
      <Text fz="body_m" fw={600}>
        <Translation tkey={'userProfile.sectionSubTitle.publications'} />
      </Text>

      <Stack gap={16}>
        <Stack
          gap={0}
          bg="#F9F9F9"
          p={14}
          style={{ borderRadius: theme.radius.xl }}
        >
          <Stack gap={0}>
            <ScrollAreaAutosize
              mx="auto"
              w="100%"
              mah="60dvh"
              scrollbars="y"
              offsetScrollbars="present"
            >
              <Text
                ref={publicationRef}
                className={showMore ? '' : 'line-clamp-6'}
                dangerouslySetInnerHTML={{
                  __html: publication
                    ? publication
                    : `<span style="color: gray; font-size: 14px">None</span>`,
                }}
              />
            </ScrollAreaAutosize>
            {publicationRef?.current &&
              publicationRef?.current?.offsetHeight > 140 && (
                <Text
                  c="dimmed"
                  fw={400}
                  fz="caption_l"
                  onClick={() => setShowMore(!showMore)}
                  className="cursor-pointer hover:underline"
                >
                  Show {showMore ? 'less' : 'more...'}
                </Text>
              )}
          </Stack>
        </Stack>
      </Stack>
    </Stack>
  );
}
