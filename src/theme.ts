const appTheme = createTheme({
  palette: {
    mode: 'light', // or 'dark'
    primary: {
      main: '#673ab7', // purple accent for PII/security
    },
  },
  breakpoints: {
    values: {
      xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536,
    },
  },
});

export default appTheme;
import { createTheme } from '@mui/material/styles';