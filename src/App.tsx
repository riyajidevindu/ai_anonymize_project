// src/App.tsx

import { ThemeProvider } from '@mui/material/styles';
import { AppProvider } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import { HashRouter } from 'react-router-dom';
import appTheme from './theme';
import { NAVIGATION } from './navigation';
import AppPageContent from './components/AppPageContent'; 

export default function PiiMonitorDashboard() {
  // Setup routing, authentication, etc, above

  return (
    <ThemeProvider theme={appTheme}>
      <HashRouter>
        <AppProvider navigation={NAVIGATION}>
          <DashboardLayout>
            <AppPageContent />
          </DashboardLayout>
        </AppProvider>
      </HashRouter>
    </ThemeProvider>
  );
}
