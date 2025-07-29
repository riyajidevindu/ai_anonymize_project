import React, { useState, useMemo } from 'react';
import { Typography, Box, Paper, Card, CardContent, TextField, Select, MenuItem, InputLabel, FormControl, ToggleButtonGroup, ToggleButton, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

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
    dateTime: '2023-10-29 12:00:00',
    inputPrompt: 'My shipping address is 123 Main St, Anytown, USA. My SSN for verification is 123-45-678.',
    anonymizedPrompt: 'My shipping address is [ADDRESS]. My SSN for verification is [SSN].',
    piiTypes: 'Address, SSN',
    source: 'DesktopApp1',
  },
  {
    id: 4,
    dateTime: '2023-10-29 14:20:00',
    inputPrompt: 'User session from IP 192.168.1.1. The user is Jane Smith.',
    anonymizedPrompt: 'User session from IP [IP_ADDRESS]. The user is [PERSON].',
    piiTypes: 'IP Address, Person',
    source: 'WebApp2',
  },
];

type Log = typeof detectionLogs[0];

const LogCard: React.FC<{ log: Log }> = ({ log }) => (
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

const LogsTableView: React.FC<{ logs: Log[] }> = ({ logs }) => (
  <Paper sx={{ width: '100%', overflow: 'hidden' }}>
    <Box sx={{ width: '100%', overflowX: 'auto' }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell>Date/Time</TableCell>
            <TableCell>Source</TableCell>
            <TableCell>Detected PII</TableCell>
            <TableCell>Input Prompt</TableCell>
            <TableCell>Anonymized Prompt</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {logs.map((log) => (
            <TableRow hover key={log.id}>
              <TableCell>{log.dateTime}</TableCell>
              <TableCell>{log.source}</TableCell>
              <TableCell>{log.piiTypes}</TableCell>
              <TableCell>{log.inputPrompt}</TableCell>
              <TableCell>{log.anonymizedPrompt}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  </Paper>
);

const DetectionLogsPage: React.FC = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [source, setSource] = useState('');
  const [piiType, setPiiType] = useState('');
  const [viewMode, setViewMode] = useState('list');

  const sources = useMemo(() => [...new Set(detectionLogs.map(log => log.source))], []);

  const filteredLogs = useMemo(() => {
    return detectionLogs.filter(log => {
      const logDate = new Date(log.dateTime.split(' ')[0]);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && logDate < start) return false;
      if (end && logDate > end) return false;
      if (source && log.source !== source) return false;
      if (piiType && !log.piiTypes.toLowerCase().includes(piiType.toLowerCase())) return false;

      return true;
    });
  }, [startDate, endDate, source, piiType]);

  const handleViewChange = (event: React.MouseEvent<HTMLElement>, newView: string | null) => {
    if (newView !== null) {
      setViewMode(newView);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" gutterBottom>
          Detection Logs
        </Typography>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewChange}
          aria-label="view mode"
        >
          <ToggleButton value="list" aria-label="list view">List</ToggleButton>
          <ToggleButton value="table" aria-label="table view">Table</ToggleButton>
        </ToggleButtonGroup>
      </Box>
      
      <Paper sx={{ p: 2, mb: 3, boxShadow: 3 }}>
        <Box
          display="grid"
          gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }}
          gap={2}
        >
          <TextField
            label="Start Date"
            type="date"
            fullWidth
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="End Date"
            type="date"
            fullWidth
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <FormControl fullWidth>
            <InputLabel>Source</InputLabel>
            <Select
              value={source}
              label="Source"
              onChange={(e) => setSource(e.target.value)}
            >
              <MenuItem value=""><em>All</em></MenuItem>
              {sources.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField
            label="PII Type"
            fullWidth
            value={piiType}
            onChange={(e) => setPiiType(e.target.value)}
          />
        </Box>
      </Paper>

      {viewMode === 'list' ? (
        <Box display="grid" gridTemplateColumns="1fr" gap={3}>
          {filteredLogs.length > 0 ? (
            filteredLogs.map(log => (
              <LogCard key={log.id} log={log} />
            ))
          ) : (
            <Typography sx={{ textAlign: 'center', mt: 4 }}>No logs match the current filters.</Typography>
          )}
        </Box>
      ) : (
        filteredLogs.length > 0 ? (
          <LogsTableView logs={filteredLogs} />
        ) : (
          <Typography sx={{ textAlign: 'center', mt: 4 }}>No logs match the current filters.</Typography>
        )
      )}
    </Box>
  );
};

export default DetectionLogsPage;
