import React, { useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import DashBoardPIIAnalyticsWidget from './Dashboard/DashBoardPIIAnalyticsWidget';
import DetectionLogsWidget from './Dashboard/DetectionLogsWidget';
import AppComparisionWidget from './Dashboard/AppComparisionWidget';
import StatsWidget from './Dashboard/StatsWidget';

interface DashboardWidgetProps {
  user: {
    id: number;
    username: string;
    email: string;
    password: string;
  } | null;
}

const DashboardWidget: React.FC<DashboardWidgetProps> = ({ user }) => {
  const [focused, setFocused] = useState<string | null>(null);

  const getStyle = (widgetName: string, defaultFlex: number) => {
    const isFocused = focused === widgetName;
    const isAnotherFocused = focused !== null && !isFocused;

    let flexGrow;
    if (isFocused) {
      flexGrow = 5; // Greatly expand the focused item
    } else if (isAnotherFocused) {
      flexGrow = 1; // Shrink non-focused items
    } else {
      flexGrow = defaultFlex; // Use default size when nothing is focused
    }

    return {
      flexGrow,
      transition: 'flex-grow 0.5s ease-in-out',
      minHeight: '200px', // Guarantee visibility
      minWidth: '200px',  // Guarantee visibility
      display: 'flex',
      flexDirection: 'column',
    };
  };

  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 10px)' }}>
      {user && (
        <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
          Welcome back, {user.username}!
        </Typography>
      )}
      <StatsWidget />
      <Box 
        display="flex" 
        flexDirection="column" 
        gap={3} 
        flexGrow={1} 
        onMouseLeave={() => setFocused(null)}
      >
        <Box display="flex" flexDirection="row" gap={3} sx={{ flexGrow: 4, minHeight: 0 }}>
          <Box
            sx={getStyle('pii', 1)}
            onMouseEnter={() => setFocused('pii')}
          >
            <Paper sx={{ p: 2, width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <DashBoardPIIAnalyticsWidget />
            </Paper>
          </Box>
          <Box
            sx={getStyle('comparison', 2)}
            onMouseEnter={() => setFocused('comparison')}
          >
            <Paper sx={{ p: 2, width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <AppComparisionWidget />
            </Paper>
          </Box>
        </Box>
        <Box
          sx={getStyle('logs', 1)}
          onMouseEnter={() => setFocused('logs')}
        >
          <Paper sx={{ p: 2, width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <DetectionLogsWidget />
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardWidget;
