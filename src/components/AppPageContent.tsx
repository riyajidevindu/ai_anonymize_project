// Example fix: ensure the file exports a React component
import React from 'react';
import { Routes, Route} from 'react-router-dom';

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
  return (
    <div>
      <Routes>
        <Route path="/dashboard" element={<DashboardWidget />} />
        <Route path="/detection-logs" element={<DetectionLogsWidget />} />
        <Route path="/avoidance-strategies" element={<AvoidanceStrategiesWidget />} />
        <Route path="/pii-analytics" element={<PIIAnalyticsWidget />} />
        <Route path="/application-comparison" element={<AppComparisionWidget />} />
        <Route path="/percentages-metrics" element={<PercentagesMetricsWidget />} />
        <Route path="/reports" element={<ReportsWidget />} />
        <Route path="/settings/account" element={<AccountSettingsWidget />} />
        <Route path="/settings/app" element={<AppSettingsWidget />} />
      </Routes>
    </div>
  );
};

export default AppPageContent;