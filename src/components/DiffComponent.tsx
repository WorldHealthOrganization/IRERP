import { Box, Grid, Text } from '@mantine/core';
import { diffWords } from 'diff';

export default function DiffComponent({
  oldText,
  newText,
}: {
  oldText: string;
  newText: string;
}) {
  const diff = diffWords(oldText, newText);
  const textStyle = {
    wordBreak: 'break-word' as const,
    overflowWrap: 'break-word' as const,
    whiteSpace: 'normal' as const,
  };
  return (
    <Grid>
      <Grid.Col span={6} bg="red.0" p="md">
        <Text fz="xs" fw={500} c="red.9">
          Previous Version
        </Text>
        <Box style={textStyle}>
          {diff
            .filter((part) => !part.added)
            .map((part, index) => {
              return (
                <Text
                  component="span"
                  key={index}
                  fz="caption_l"
                  c={part.removed ? 'red.9' : 'dimmed'}
                  fw={part.removed ? 300 : 400}
                  style={{
                    ...textStyle,
                    ...(part.removed ? { textDecoration: 'line-through' } : {}),
                  }}
                >
                  {part.value}
                </Text>
              );
            })}
        </Box>
      </Grid.Col>
      <Grid.Col span={6} bg="green.0" p="sm">
        <Text fz="xs" fw={500} c="green.9">
          Latest Version
        </Text>
        <Box>
          {diff
            .filter((part) => !part.removed)
            .map((part, index) => {
              return (
                <Text
                  component="span"
                  key={index}
                  fz="caption_l"
                  c={part.added ? 'green.9' : 'dimmed'}
                  fw={part.added ? 500 : 400}
                  style={textStyle}
                >
                  {part.value}
                </Text>
              );
            })}
        </Box>
      </Grid.Col>
    </Grid>
  );
}
