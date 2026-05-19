import { createTheme, alpha } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#a78bfa',
      light: '#c4b5fd',
      dark: '#7c3aed',
      contrastText: '#0f0a1e',
    },
    secondary: {
      main: '#f472b6',
      light: '#f9a8d4',
      dark: '#db2777',
      contrastText: '#0f0a1e',
    },
    background: {
      default: '#0f0a1e',
      paper: '#1a1035',
    },
    error: { main: '#f87171' },
    warning: { main: '#fbbf24' },
    success: { main: '#34d399' },
    info: { main: '#60a5fa' },
    text: {
      primary: '#f1f0f9',
      secondary: '#a09bbf',
    },
    divider: alpha('#a78bfa', 0.15),
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700 },
    h2: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700 },
    h3: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 600 },
    h4: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'linear-gradient(135deg, #0f0a1e 0%, #1a0a2e 50%, #0f0a1e 100%)',
          backgroundAttachment: 'fixed',
          minHeight: '100vh',
          scrollbarWidth: 'thin',
          scrollbarColor: '#7c3aed #1a1035',
        },
        '::-webkit-scrollbar': { width: '6px' },
        '::-webkit-scrollbar-track': { background: '#1a1035' },
        '::-webkit-scrollbar-thumb': {
          background: '#7c3aed',
          borderRadius: '3px',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(145deg, rgba(26,16,53,0.9) 0%, rgba(15,10,30,0.9) 100%)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(167,139,250,0.15)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            border: '1px solid rgba(167,139,250,0.4)',
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 60px rgba(124,58,237,0.3)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 24px',
          transition: 'all 0.2s ease',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
          boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
          '&:hover': {
            background: 'linear-gradient(135deg, #6d28d9, #8b5cf6)',
            boxShadow: '0 6px 30px rgba(124,58,237,0.6)',
            transform: 'translateY(-1px)',
          },
        },
        outlinedPrimary: {
          borderColor: 'rgba(167,139,250,0.5)',
          '&:hover': {
            borderColor: '#a78bfa',
            background: 'rgba(167,139,250,0.08)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': { borderColor: 'rgba(167,139,250,0.25)' },
            '&:hover fieldset': { borderColor: 'rgba(167,139,250,0.5)' },
            '&.Mui-focused fieldset': { borderColor: '#a78bfa' },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(15,10,30,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(167,139,250,0.15)',
          boxShadow: 'none',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: 'rgba(26,16,53,0.98)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(167,139,250,0.15)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          background: 'linear-gradient(145deg, #1a1035, #0f0a1e)',
          border: '1px solid rgba(167,139,250,0.2)',
        },
      },
    },
  },
})
