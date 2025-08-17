import React, { useEffect, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';

import DashboardWidget from './DashboardWidget.tsx';
import DetectionLogsPage from './DetectionLogsPage';
import AvoidanceStrategiesPage from './AvoidanceStrategiesPage';
import PIIAnalyticsPage from './PIIAnalyticsPage';
import ReportsPage from './ReportsPage';
import AccountSettingsWidget from './Settings/AccountSettingsWidget';
import AppSettingsWidget from './Settings/AppSettingsWidget';
import AppComparisionPage from './AppComparisionPage.tsx';
import PiiDataReportPage from './Reports/PiiDataReportPage';
import AppWiseReportPage from './Reports/AppWiseReportPage';
import LogsReportPage from './Reports/LogsReportPage';
import PiiCheckerPage from './PIICheckerPage.tsx'
// User interface for session management
interface User {
  id: number;
  username: string;
  email: string;
  password?: string;
}

// Props interface for the component
interface AppPageContentProps {
  user: User | null;
  onLogout: () => void;
}

const AppPageContent: React.FC<AppPageContentProps> = ({ user, onLogout }) => {
  const [pathname, setPathname] = useState(window.location.pathname);

  // Listen for pathname changes without page refresh
  useEffect(() => {
    const handleLocationChange = () => {
      setPathname(window.location.pathname);
    };

    // Listen for browser navigation (back/forward)
    window.addEventListener('popstate', handleLocationChange);

    // Listen for programmatic navigation
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;
    
    window.history.pushState = function(...args) {
      originalPushState.apply(window.history, args);
      handleLocationChange();
    };
    
    window.history.replaceState = function(...args) {
      originalReplaceState.apply(window.history, args);
      handleLocationChange();
    };

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.history.pushState = originalPushState;
      window.history.replaceState = originalReplaceState;
    };
  }, []);

  console.log('Current pathname:', pathname);
  console.log('Current user:', user);

  // Route mapping object - maps pathname to component
  const routeComponents = {
    '/': DashboardWidget,
    '/dashboard': DashboardWidget,
    '/detection-logs': DetectionLogsPage,
    '/avoidance-strategies': AvoidanceStrategiesPage,
    '/pii-analytics': PIIAnalyticsPage,
    '/reports': ReportsPage,
    '/reports/pii-data': PiiDataReportPage,
    '/reports/app-wise': AppWiseReportPage,
    '/reports/logs': LogsReportPage,
    '/application-comparison': AppComparisionPage,
    '/settings/app': AppSettingsWidget,
    '/settings/account': AccountSettingsWidget,
    '/PII-Checker': PiiCheckerPage,
  };

  // Get the component for current pathname, fallback to DashboardWidget
  const Component = routeComponents[pathname as keyof typeof routeComponents] || DashboardWidget;

  return (
    <div>
      {/* Add user info header if on account settings page */}
      {pathname === '/settings/account' && user && (
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Typography variant="h6">Account Settings</Typography>
          <Typography variant="body2" color="textSecondary">
            Logged in as: {user.username} ({user.email})
          </Typography>
        </Box>
      )}

      {/* Render the component and pass user data and logout function where needed */}
      {(() => {
        const componentProps: any = {};
        if (user) {
          const userWithPassword = { ...user, password: user.password || '' };
          if (Component === DashboardWidget || Component === AccountSettingsWidget) {
            componentProps.user = userWithPassword;
          }
          if (Component === AccountSettingsWidget) {
            componentProps.onLogout = onLogout;
          }
        } else {
            if (Component === DashboardWidget || Component === AccountSettingsWidget) {
                componentProps.user = null;
            }
            if (Component === AccountSettingsWidget) {
                componentProps.onLogout = onLogout;
            }
        }
        
        return <Component {...componentProps} />;
      })()}
    </div>
  );
};

export default AppPageContent;
