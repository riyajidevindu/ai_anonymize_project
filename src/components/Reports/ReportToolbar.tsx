import React from 'react';
import { Box, Button } from '@mui/material';
import { Print } from '@mui/icons-material';

interface ReportToolbarProps {
  onPrint: () => void;
}

const ReportToolbar: React.FC<ReportToolbarProps> = ({ onPrint }) => {
  return (
    <Box className="no-print" sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
      <Button variant="contained" startIcon={<Print />} onClick={onPrint}>
        Print to PDF
      </Button>
    </Box>
  );
};

export default ReportToolbar;
