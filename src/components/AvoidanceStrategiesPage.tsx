import React, { useState, useMemo } from 'react';
import { Typography, Box, ToggleButtonGroup, ToggleButton } from '@mui/material';
import AcceptanceAnalytics from './AvoidanceStrategies/AcceptanceAnalytics';
import StrategyLogCard, { StrategyLog } from './AvoidanceStrategies/StrategyLogCard';
import StrategyLogsTableView from './AvoidanceStrategies/StrategyLogsTableView';
import LogFilters from './DetectionLogs/LogFilters'; // Reusing the filters

const strategyLogs: StrategyLog[] = [
  {
    id: 1,
    dateTime: '2023-10-28 10:30:00',
    user_inputs: 'Hi, my name is John Doe and my email is john.doe@example.com. Please send me the report.',
    anonymized_inputs: 'Hi, my name is [PERSON] and my email is [EMAIL]. Please send me the report.',
    source_app: 'WebApp1',
    user_accepted: 1,
  },
  {
    id: 2,
    dateTime: '2023-10-28 11:15:00',
    user_inputs: 'Please call me at 555-123-4567 to discuss the invoice.',
    anonymized_inputs: 'Please call me at [PHONE] to discuss the invoice.',
    source_app: 'MobileApp1',
    user_accepted: 0,
  },
  {
    id: 3,
    dateTime: '2023-10-29 12:00:00',
    user_inputs: 'My shipping address is 123 Main St, Anytown, USA.',
    anonymized_inputs: 'My shipping address is [ADDRESS].',
    source_app: 'DesktopApp1',
    user_accepted: 1,
  },
  {
    id: 4,
    dateTime: '2023-10-29 14:20:00',
    user_inputs: 'User session from IP 192.168.1.1.',
    anonymized_inputs: 'User session from IP [IP_ADDRESS].',
    source_app: 'WebApp2',
    user_accepted: 1,
  },
];

const AvoidanceStrategiesPage: React.FC = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [source, setSource] = useState('');
  const [piiType, setPiiType] = useState('');
  const [status, setStatus] = useState('');
  const [viewMode, setViewMode] = useState('list');

  const sources = useMemo(() => [...new Set(strategyLogs.map(log => log.source_app))], []);

  const filteredLogs = useMemo(() => {
    return strategyLogs.filter(log => {
      const logDate = new Date(log.dateTime.split(' ')[0]);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && logDate < start) return false;
      if (end && logDate > end) return false;
      if (source && log.source_app !== source) return false;
      if (status && log.user_accepted.toString() !== status) return false;

      return true;
    });
  }, [startDate, endDate, source, status]);

  const acceptedCount = useMemo(() => filteredLogs.filter(log => log.user_accepted === 1).length, [filteredLogs]);
  const rejectedCount = useMemo(() => filteredLogs.filter(log => log.user_accepted === 0).length, [filteredLogs]);

  const handleViewChange = (event: React.MouseEvent<HTMLElement>, newView: string | null) => {
    if (newView !== null) {
      setViewMode(newView);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
        Avoidance Strategies
      </Typography>
      
      <AcceptanceAnalytics accepted={acceptedCount} rejected={rejectedCount} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">History</Typography>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewChange}
        >
          <ToggleButton value="list">List</ToggleButton>
          <ToggleButton value="table">Table</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <LogFilters
        startDate={startDate}
        endDate={endDate}
        source={source}
        piiType={piiType}
        status={status}
        sources={sources}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSourceChange={setSource}
        onPiiTypeChange={setPiiType}
        onStatusChange={setStatus}
      />

      {viewMode === 'list' ? (
        <Box display="grid" gridTemplateColumns="1fr" gap={3}>
          {filteredLogs.length > 0 ? (
            filteredLogs.map(log => (
              <StrategyLogCard key={log.id} log={log} />
            ))
          ) : (
            <Typography sx={{ textAlign: 'center', mt: 4 }}>No logs match the current filters.</Typography>
          )}
        </Box>
      ) : (
        filteredLogs.length > 0 ? (
          <StrategyLogsTableView logs={filteredLogs} />
        ) : (
          <Typography sx={{ textAlign: 'center', mt: 4 }}>No logs match the current filters.</Typography>
        )
      )}
    </Box>
  );
};

export default AvoidanceStrategiesPage;
