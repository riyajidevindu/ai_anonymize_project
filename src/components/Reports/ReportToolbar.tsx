import React from 'react';
import { Box, Button } from '@mui/material';
import { Print, Visibility } from '@mui/icons-material';

interface ReportToolbarProps {
  onPrint: () => void;
  onViewAll: () => void;
}

const ReportToolbar: React.FC<ReportToolbarProps> = ({ onPrint, onViewAll }) => {
  return (
    <Box className="no-print" sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2, gap: 1 }}>
      <Button variant="contained" startIcon={<Visibility />} onClick={onViewAll}>
        View All Details
      </Button>
      <Button variant="contained" startIcon={<Print />} onClick={onPrint}>
        Print to PDF
      </Button>
    </Box>
  );
};

export default ReportToolbar;
