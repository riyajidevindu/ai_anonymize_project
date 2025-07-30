import { createTheme } from '@mui/material/styles';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#673ab7',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          '--loading-bg-1': '#e0c3fc',
          '--loading-bg-2': '#8ec5fc',
          '--loading-bg-3': '#e0c3fc',
          '--loading-bg-4': '#8ec5fc',
          '--loading-text-color': '#333',
        },
      },
    },
  },
});

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#9575cd',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          '--loading-bg-1': '#232526',
          '--loading-bg-2': '#414345',
          '--loading-bg-3': '#232526',
          '--loading-bg-4': '#414345',
          '--loading-text-color': '#fff',
        },
      },
    },
  },
});

export { lightTheme, darkTheme };
