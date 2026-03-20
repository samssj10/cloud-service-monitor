import React from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { Snackbar, Alert, Box, CircularProgress } from '@mui/material';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorFallback from './components/common/ErrorFallback.jsx';
import { RoleProvider, useRole } from './context/RoleContext.jsx';
import { DashboardProvider, useDashboard } from './context/DashboardContext.jsx';
import Header from './components/layout/Header.jsx';
import TabLayout from './components/layout/TabLayout.jsx';
import ServicesTab from './components/services/ServicesTab.jsx';
const IncidentsTab = React.lazy(() => import('./components/incidents/IncidentsTab.jsx'));
import { dashboardConfig } from './config/dashboardConfig.js';
import { hasRole } from './utils/roleUtils.js';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1565C0',
      light: '#1976D2',
      dark: '#0D47A1',
      50: '#E3F2FD',
      200: '#90CAF9',
    },
    background: {
      default: '#F4F6F8',
      paper: '#FFFFFF',
    },
    divider: '#E2E8F0',
    header: {
      background: '#0A1929',
      accent: '#4FC3F7',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: { fontWeight: 700 },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6 },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 6 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
  },
  shape: { borderRadius: 8 },
});

// Inner component to access context
function AppContent() {
  const { snackbar, closeSnackbar } = useDashboard();
  const { role } = useRole();
  const [manualRefreshTick, setManualRefreshTick] = React.useState(0);

  const handleManualRefresh = () => {
    setManualRefreshTick((t) => t + 1);
  };

  // Determine active tab content based on role & activeTab from context
  const { activeTab } = useDashboard();

  // Guard: if current tab not available to role, fall back to first available
  const visibleTabs = dashboardConfig.tabs.filter((t) => hasRole(role, t.roles));
  const effectiveTab = visibleTabs.some((t) => t.id === activeTab)
    ? activeTab
    : visibleTabs[0]?.id;

  return (
    <>
      <Header onManualRefresh={handleManualRefresh} />
      <TabLayout>
        {effectiveTab === 'services' && <ServicesTab key={`services-${manualRefreshTick}`} />}
        {effectiveTab === 'incidents' && hasRole(role, ['Admin', 'Operator']) && (
          <React.Suspense fallback={<Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>}>
            <IncidentsTab key={`incidents-${manualRefreshTick}`} />
          </React.Suspense>
        )}
      </TabLayout>

      {/* Global Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ minWidth: 280, boxShadow: 3 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RoleProvider>
        <DashboardProvider>
          <ErrorBoundary FallbackComponent={ErrorFallback}>
            <AppContent />
          </ErrorBoundary>
        </DashboardProvider>
      </RoleProvider>
    </ThemeProvider>
  );
}
