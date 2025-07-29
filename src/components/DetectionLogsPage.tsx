import React, { useState, useMemo } from 'react';
import { Typography, Box, ToggleButtonGroup, ToggleButton } from '@mui/material';
import LogCard, { Log } from './DetectionLogs/LogCard';
import LogsTableView from './DetectionLogs/LogsTableView';
import LogFilters from './DetectionLogs/LogFilters';

const detectionLogs: Log[] = [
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
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2, position: 'relative' }}>
        <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', flex: 1 }}>
          Detection Logs
        </Typography>
        <Box sx={{ position: 'absolute', right: 0 }}>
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
      </Box>
      
      <LogFilters
        startDate={startDate}
        endDate={endDate}
        source={source}
        piiType={piiType}
        sources={sources}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSourceChange={setSource}
        onPiiTypeChange={setPiiType}
      />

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
