// Example fix: ensure the file exports a React component
import React, { useEffect, useState } from 'react';
import DashboardWidget from './DashboardWidget';
import DetectionLogsWidget from './DetectionLogsWidget';
import AvoidanceStrategiesWidget from './AvoidanceStrategiesWidget';
import PIIAnalyticsWidget from './PIIAnalyticsWidget';
import AppComparisionWidget from './AppComparisionWidget';
import PercentagesMetricsWidget from './PercentagesWidget';
import ReportsWidget from './ReportWidget';
import AccountSettingsWidget from './AccountSettingsWidget';
import AppSettingsWidget from './AppSettingsWidget';


const AppPageContent: React.FC = () => {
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

  // Route mapping object - maps pathname to component
  const routeComponents = {
    '/': DashboardWidget,
    '/dashboard': DashboardWidget,
    '/detection-logs': DetectionLogsWidget,
    '/avoidance-strategies': AvoidanceStrategiesWidget,
    '/pii-analytics': PIIAnalyticsWidget,
    '/reports': ReportsWidget,
    '/reports/pii-data': ReportsWidget,
    '/reports/app-wise': ReportsWidget,
    '/reports/logs': ReportsWidget,
    '/application-comparison': AppComparisionWidget,
    '/settings/app': AppSettingsWidget,
    '/percentages': PercentagesMetricsWidget,
    '/settings/account': AccountSettingsWidget
  };
  // Get the component for current pathname, fallback to DashboardWidget
  const Component = routeComponents[pathname as keyof typeof routeComponents] || DashboardWidget;

  return (
    <div>
      <Component />
    </div>
  );
};

export default AppPageContent;
 