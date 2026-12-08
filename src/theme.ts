import { createTheme } from '@mui/material/styles'

// Orange & white theme. Shades are picked so text stays readable (WCAG AA):
// white text on `orange` is 5.2:1; `orangeBright` is for graphics only (logo, accents).
export const tokens = {
  orange: '#C2410C',
  orangeDark: '#9A3412',
  orangeBright: '#F97316',
  orangeSoft: '#FFEDD5',
  cream: '#FFF7ED',
  white: '#FFFFFF',
  ink: '#1C1917',
  body: '#44403C',
  muted: '#57534E',
  border: '#E7E5E4',
  fieldBorder: '#A8A29E',
}

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: tokens.orange,
      dark: tokens.orangeDark,
      light: tokens.orangeBright,
      contrastText: tokens.white,
    },
    text: { primary: tokens.ink, secondary: tokens.muted },
    background: { default: tokens.white, paper: tokens.white },
    divider: tokens.border,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    h1: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.01em', color: tokens.ink },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '0.9375rem' },
    overline: {
      fontSize: '0.8125rem',
      fontWeight: 700,
      letterSpacing: '0.08em',
      lineHeight: 1.4,
      color: tokens.orange,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '::selection': { backgroundColor: tokens.orangeSoft, color: tokens.ink },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { padding: '12px 20px', minHeight: 48, borderRadius: 10 },
        contained: {
          '&:hover': { backgroundColor: tokens.orangeDark },
        },
        outlined: {
          borderWidth: 1.5,
          borderColor: tokens.orange,
          color: tokens.orange,
          backgroundColor: tokens.white,
          '&:hover': { borderWidth: 1.5, borderColor: tokens.orangeDark, color: tokens.orangeDark, backgroundColor: tokens.cream },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        outlined: { borderColor: tokens.border },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: tokens.white,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: tokens.fieldBorder },
          '&:hover:not(.Mui-error) .MuiOutlinedInput-notchedOutline': { borderColor: tokens.orangeBright },
        },
      },
    },
    MuiLink: {
      defaultProps: { underline: 'hover' },
      styleOverrides: { root: { color: tokens.orange, fontWeight: 600, '&:hover': { color: tokens.orangeDark } } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.9375rem',
          color: tokens.orange,
          backgroundColor: tokens.white,
          border: 0,
          borderRadius: 0,
          padding: '12px 16px',
          '&:hover': { backgroundColor: tokens.cream },
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: tokens.orange, color: tokens.white },
        },
      },
    },
  },
})
