import { Box, Grid, Spoiler, Text, TextProps } from '@mantine/core';
import { useFieldHistoryContext } from '@pages/auth/protocolReview/contexts/fieldHistory';
import ViewBase, { ViewBaseProps } from './components/ViewBase';

export interface RichTextViewProps extends TextProps {
  containerProps?: Omit<ViewBaseProps, 'label'>;
  label: React.ReactNode;
  value: string | TrustedHTML;
  oldValue?: string | TrustedHTML;
}
export default function RichTextView({
  value,
  label,
  containerProps,
  oldValue,
  ...rest
}: RichTextViewProps) {
  const { showDiff } = useFieldHistoryContext();
  const isValuesEqual = value === oldValue;
  return (
    <ViewBase {...containerProps} label={label}>
      <Spoiler
        maxHeight={50}
        styles={{
          control: {
            color: 'var(--mantine-color-blue-9)',
            '&:hover': {
              textDecorationColor: 'var(--mantine-color-blue-9)',
            },
          },
        }}
        showLabel={
          <Text fz="caption_l" c="blue.9" fw={400}>
            Show more...
          </Text>
        }
        hideLabel={
          <Text fz="caption_l" c="blue.9" fw={400}>
            Show less
          </Text>
        }
      >
        {showDiff ? (
          isValuesEqual ? (
            <Box bg="blue.0" p="sm">
              <Text fz="xs" fw={500} c="blue.9">
                Unchanged
              </Text>
              <Text
                dangerouslySetInnerHTML={{ __html: value }}
                {...rest}
              ></Text>
            </Box>
          ) : (
            <Grid>
              <Grid.Col span={6} bg="red.0" p="md">
                <Text fz="xs" fw={500} c="red.9">
                  Previous Version
                </Text>
                <Text
                  dangerouslySetInnerHTML={{ __html: oldValue as string }}
                  {...rest}
                ></Text>
              </Grid.Col>
              <Grid.Col span={6} bg="green.0" p="sm">
                <Text fz="xs" fw={500} c="green.9">
                  Latest Version
                </Text>
                <Text
                  dangerouslySetInnerHTML={{ __html: value as string }}
                  {...rest}
                ></Text>
              </Grid.Col>
            </Grid>
          )
        ) : (
          <Text dangerouslySetInnerHTML={{ __html: value }} {...rest}></Text>
        )}
      </Spoiler>
    </ViewBase>
  );
}
