import { sizes } from '@configs/theme/SPACINGS';
import { TYPOGRAPHY } from '@configs/theme/TYPOGRAPHY';
import { colorsTuple, createTheme } from '@mantine/core';
import { COLORS } from './configs/theme/COLORS';
import { COMPONENTS } from './configs/theme/COMPONENT_THEMES';

const theme = createTheme({
  breakpoints: {
    sm: '844px',
    md: '1440px',
  },
  ...TYPOGRAPHY,
  // COLORS
  primaryColor: 'primary',
  colors: { ...COLORS, primary: colorsTuple(COLORS.gray[12]) },

  ...sizes,
  components: COMPONENTS,
});

export default theme;
