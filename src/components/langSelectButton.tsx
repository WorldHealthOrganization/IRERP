import languages from '@/data/language.json';
import { Center, rem, Select, Text, ThemeIcon } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { useState } from 'react';

const LangSelectButton = () => {
  const [selected, setSelected] = useState<string>('en-US');

  // return <div></div>;
  /* Enable below code if you want to use language select option */
  if (!Number(__ENV__.VITE_LANGUAGE_SELECT_FEATURE)) return <div></div>;
  return (
    <Select
      data-testid="language-select"
      size="xs"
      w={rem(130)}
      px={rem(12)}
      fw={500}
      value={selected}
      leftSection={
        <ThemeIcon variant="transparent" data-testid="selected-flag">
          {languages.find((lang) => lang.code === selected)?.flag}
        </ThemeIcon>
      }
      onChange={(value) => setSelected(value as string)}
      data={languages.map((lang) => ({
        value: lang.code,
        label: lang.label,
        flag: lang.flag,
      }))}
      renderOption={(item) => (
        <Center data-testid={`option-${item.option.value}`}>
          <Text>
            {/* @ts-expect-error flag is valid value */}
            {item.option.flag}
            {item.option.label}
          </Text>
        </Center>
      )}
      rightSectionPointerEvents="none"
      rightSection={<IconChevronDown size={16} data-testid="dropdown-icon" />}
    />
  );
};

export default LangSelectButton;
