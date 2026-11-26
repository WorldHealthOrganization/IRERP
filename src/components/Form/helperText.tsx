import Translation from '@components/Translation';
import { Flex, MantineFontSize, rem, Text, ThemeIcon } from '@mantine/core';
import { IconExclamationCircle } from '@tabler/icons-react';
import { ReactNode } from 'react';

interface HelperTextProps {
  helperText?: string | ReactNode;
  spacing?: number;
  color?: string;
  size?: MantineFontSize;
}

const HelperText = ({ helperText, spacing, color, size }: HelperTextProps) => {
  return (
    <Flex
      direction={'row'}
      gap={rem(6)}
      c="gray"
      mt={rem(spacing ? spacing : 8)}
    >
      <ThemeIcon variant="subtle" size={rem(20)}>
        {/* IconInfoCircle */}
        <IconExclamationCircle color={color ? color : 'gray'} />
      </ThemeIcon>
      <Text
        size={size || 'sm'}
        c={color ? color : 'gray'}
        style={{
          textWrap: 'wrap',
        }}
      >
        {typeof helperText === 'string' ? (
          <Translation tkey={helperText} />
        ) : (
          helperText
        )}
      </Text>
    </Flex>
  );
};

export default HelperText;
