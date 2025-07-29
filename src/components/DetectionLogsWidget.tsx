import React from 'react';
import { Typography, Box } from '@mui/material';

const DetectionLogsWidget: React.FC = () => {
  return (
    <React.Fragment>
      <Typography component="h2" variant="h6" color="primary" gutterBottom>
        Detection Logs
      </Typography>
      <Box sx={{ flexGrow: 1 }}>
        {/* Table of detection logs will go here */}
        <Typography>
          Detection logs placeholder
        </Typography>
      </Box>
    </React.Fragment>
  );
};

export default DetectionLogsWidget;
