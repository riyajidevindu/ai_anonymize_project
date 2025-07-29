import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import PIIAnalyticsWidget from './PIIAnalyticsWidget';
import DetectionLogsWidget from './DetectionLogsWidget';
import AppComparisionWidget from './AppComparisionWidget';

interface DashboardWidgetProps {
  user: {
    id: number;
    username: string;
    email: string;
    password: string;
  } | null;
}

const DashboardWidget: React.FC<DashboardWidgetProps> = ({ user }) => {
  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      {user && (
        <Typography variant="h6" gutterBottom>
          Welcome back, {user.username}!
        </Typography>
      )}
      <Box
        display="grid"
        gridTemplateColumns="repeat(12, 1fr)"
        gap={3}
      >
        <Box gridColumn="span 8">
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 240,
            }}
          >
            <PIIAnalyticsWidget />
          </Paper>
        </Box>
        <Box gridColumn="span 4">
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 240,
            }}
          >
            <AppComparisionWidget />
          </Paper>
        </Box>
        <Box gridColumn="span 12">
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <DetectionLogsWidget />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardWidget;
