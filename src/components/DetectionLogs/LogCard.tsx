import React from 'react';
import { Typography, Box, Paper, Card, CardContent } from '@mui/material';

// Define a reusable type for a single log entry
export type Log = {
  id: number;
  dateTime: string;
  inputPrompt: string;
  anonymizedPrompt: string;
  piiTypes: string;
  source: string;
};

const LogCard: React.FC<{ log: Log }> = ({ log }) => (
  <Box>
    <Card sx={{
      p: 2,
      boxShadow: '0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23)',
      transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
      '&:hover': {
        transform: 'scale(1.02)',
        boxShadow: '0 14px 28px rgba(0,0,0,0.25), 0 10px 10px rgba(0,0,0,0.22)',
      },
    }}>
      <CardContent>
        <Typography variant="caption" color="text.secondary">
          {log.dateTime} - {log.source}
        </Typography>
        <Box mt={2}>
          <Typography variant="subtitle1" gutterBottom>Input Prompt</Typography>
          <Paper variant="outlined" sx={{ p: 1, backgroundColor: 'action.hover' }}>
            <Typography variant="body2">{log.inputPrompt}</Typography>
          </Paper>
        </Box>
        <Box mt={2}>
          <Typography variant="subtitle1" gutterBottom>Anonymized Prompt</Typography>
          <Paper variant="outlined" sx={{ p: 1, backgroundColor: 'action.hover' }}>
            <Typography variant="body2" color="success.main">{log.anonymizedPrompt}</Typography>
          </Paper>
        </Box>
        <Box mt={2}>
          <Typography variant="subtitle1">Detected PII:</Typography>
          <Typography variant="body2" color="error.main">{log.piiTypes}</Typography>
        </Box>
      </CardContent>
    </Card>
  </Box>
);

export default LogCard;
