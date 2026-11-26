import {
  MantineFontSizesValues,
  MantineLineHeightValues,
  MantineTheme,
  rem,
} from '@mantine/core';

const fontFamily: MantineTheme['fontFamily'] = 'Inter, system-ui, sans-serif';

const fontSizes: MantineFontSizesValues = {
  xs: rem(12),
  sm: rem(14),
  md: rem(16),
  lg: rem(18),
  xl: rem(20),
  body_l: rem(20),
  body_m: rem(18),
  body_s: rem(16),
  caption_l: rem(14),
  caption_m: rem(12),
  caption_s: rem(10),
};

const lineHeights: MantineLineHeightValues = {
  xs: String(16 / 12),
  sm: String(20 / 14),
  md: String(24 / 16),
  lg: String(26 / 18),
  xl: String(28 / 20),
  body_l: String(28 / 20),
  body_m: String(26 / 18),
  body_s: String(24 / 16),
  caption_l: String(20 / 14),
  caption_m: String(16 / 12),
  caption_s: String(14 / 10),
};

const headings: MantineTheme['headings'] = {
  fontFamily,
  fontWeight: '600',
  textWrap: 'pretty',
  sizes: {
    h1: { fontSize: rem(72), lineHeight: String(80 / 72) },
    h2: { fontSize: rem(64), lineHeight: String(72 / 64) },
    h3: { fontSize: rem(48), lineHeight: String(56 / 48) },
    h4: { fontSize: rem(36), lineHeight: String(44 / 36) },
    h5: { fontSize: rem(24), lineHeight: String(36 / 24) },
    h6: { fontSize: rem(20), lineHeight: String(32 / 20) },
  },
};

export const TYPOGRAPHY = {
  fontFamily,
  fontSizes,
  lineHeights,
  headings,
};
