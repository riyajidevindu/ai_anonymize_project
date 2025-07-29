import React from 'react';
import { Typography, Box, Paper, Card, CardContent } from '@mui/material';

const detectionLogs = [
  {
    id: 1,
    dateTime: '2023-10-28 10:30:00',
    inputPrompt: 'Hi, my name is John Doe and my email is john.doe@example.com. Please send me the report.',
    anonymizedPrompt: 'Hi, my name is [PERSON] and my email is [EMAIL]. Please send me the report.',
    piiTypes: 'Person, Email',
    source: 'WebApp1',
  },
  {
    id: 2,
    dateTime: '2023-10-28 11:15:00',
    inputPrompt: 'Please call me at 555-123-4567 to discuss the invoice. My credit card number is 1234-5678-9012-3456.',
    anonymizedPrompt: 'Please call me at [PHONE] to discuss the invoice. My credit card number is [CREDIT_CARD].',
    piiTypes: 'Phone, Credit Card',
    source: 'MobileApp1',
  },
  {
    id: 3,
    dateTime: '2023-10-28 12:00:00',
    inputPrompt: 'My shipping address is 123 Main St, Anytown, USA. My SSN for verification is 123-45-678.',
    anonymizedPrompt: 'My shipping address is [ADDRESS]. My SSN for verification is [SSN].',
    piiTypes: 'Address, SSN',
    source: 'DesktopApp1',
  },
  {
    id: 4,
    dateTime: '2023-10-28 14:20:00',
    inputPrompt: 'User session from IP 192.168.1.1. The user is Jane Smith.',
    anonymizedPrompt: 'User session from IP [IP_ADDRESS]. The user is [PERSON].',
    piiTypes: 'IP Address, Person',
    source: 'WebApp2',
  },
];

const LogCard: React.FC<{ log: typeof detectionLogs[0] }> = ({ log }) => (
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
);

const DetectionLogsPage: React.FC = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
        Detection Logs
      </Typography>
      <Box
        display="grid"
        gridTemplateColumns="1fr"
        gap={3}
      >
        {detectionLogs.map(log => (
          <LogCard key={log.id} log={log} />
        ))}
      </Box>
    </Box>
  );
};

export default DetectionLogsPage;
