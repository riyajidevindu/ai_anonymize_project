// src/App.tsx

import { ThemeProvider } from '@mui/material/styles';
import { AppProvider } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import appTheme from './theme';
import { NAVIGATION } from './navigation';
import AppPageContent from './components/AppPageContent'; 

export default function PiiMonitorDashboard() {
  // Setup routing, authentication, etc, above

  return (
    <ThemeProvider theme={appTheme}>
        <AppProvider navigation={NAVIGATION}
         branding={{
          title: 'SafeTrigger',
          logo: <img src="public/images/logo.png" alt="SafeTrigger" style={{ height: 32 }} />, // Optional logo
        }}
        >
          <DashboardLayout>
            <AppPageContent />
          </DashboardLayout>
        </AppProvider>
    </ThemeProvider>
  );
}
