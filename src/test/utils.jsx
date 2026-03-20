import React from 'react';
import { ThemeProvider, createTheme, Snackbar, Alert } from '@mui/material';
import { RoleProvider } from '../context/RoleContext';
import { DashboardProvider, useDashboard } from '../context/DashboardContext';
import { render } from '@testing-library/react';

const theme = createTheme();

function SnackbarDisplayer() {
  const { snackbar, closeSnackbar } = useDashboard();
  return (
    <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={closeSnackbar}>
      <Alert onClose={closeSnackbar} severity={snackbar.severity} variant="filled">
        {snackbar.message}
      </Alert>
    </Snackbar>
  );
}

export function renderWithProviders(ui, { role = 'Admin' } = {}) {
  return render(
    <ThemeProvider theme={theme}>
      <RoleProvider initialRole={role}>
        <DashboardProvider>
          {ui}
          <SnackbarDisplayer />
        </DashboardProvider>
      </RoleProvider>
    </ThemeProvider>
  );
}

export const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));
