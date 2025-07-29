import React from 'react';
import { Typography, Box } from '@mui/material';

const AppComparisionWidget: React.FC = () => {
  return (
    <React.Fragment>
      <Typography component="h2" variant="h6" color="primary" gutterBottom>
        App Comparison
      </Typography>
      <Box sx={{ flexGrow: 1 }}>
        {/* App comparison content will go here */}
        <Typography>
          App comparison placeholder
        </Typography>
      </Box>
    </React.Fragment>
  );
};

export default AppComparisionWidget;
