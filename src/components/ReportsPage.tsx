import React from 'react';
import { Box, Typography } from '@mui/material';

const ReportsPage: React.FC = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4">Reports</Typography>
      <Typography variant="body1">
        Welcome to the reports section. Please select a report from the side menu.
      </Typography>
    </Box>
  );
};

export default ReportsPage;
