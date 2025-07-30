import React from 'react';
import { Typography, Box, Paper, Card, CardContent } from '@mui/material';
import { UserPrompt as Log } from '../../services/avoidanceStrategyService';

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
          {log.created_at} - {log.source_app}
        </Typography>
        <Box mt={2}>
          <Typography variant="subtitle1" gutterBottom>Input Prompt</Typography>
          <Paper variant="outlined" sx={{ p: 1, backgroundColor: 'action.hover' }}>
            <Typography variant="body2">{log.user_inputs}</Typography>
          </Paper>
        </Box>
        <Box mt={2}>
          <Typography variant="subtitle1" gutterBottom>Anonymized Prompt</Typography>
          <Paper variant="outlined" sx={{ p: 1, backgroundColor: 'action.hover' }}>
            <Typography variant="body2" color="success.main">{log.anonymized_inputs || ''}</Typography>
          </Paper>
        </Box>
        <Box mt={2}>
          <Typography variant="subtitle1">Detected PII:</Typography>
          <Typography variant="body2" color="error.main">{log.pii_types.join(', ')}</Typography>
        </Box>
      </CardContent>
    </Card>
  </Box>
);

export default LogCard;
