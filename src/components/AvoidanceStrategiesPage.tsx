import React, { useState, useMemo, useEffect } from 'react';
import { Typography, Box, ToggleButtonGroup, ToggleButton } from '@mui/material';
import AcceptanceAnalytics from './AvoidanceStrategies/AcceptanceAnalytics';
import StrategyLogCard from './AvoidanceStrategies/StrategyLogCard';
import StrategyLogsTableView from './AvoidanceStrategies/StrategyLogsTableView';
import LogFilters from './DetectionLogs/LogFilters'; // Reusing the filters
import { getAvoidanceLogs, UserPrompt as StrategyLog } from '../services/avoidanceStrategyService';

const AvoidanceStrategiesPage: React.FC = () => {
  const [logs, setLogs] = useState<StrategyLog[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [piiTypes, setPiiTypes] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const fetchedLogs = await getAvoidanceLogs();
        setLogs(fetchedLogs);
      } catch (error) {
        console.error("Failed to fetch avoidance logs", error);
      }
    };

    fetchLogs();
  }, []);

  const sources = useMemo(() => [...new Set(logs.map(log => log.source_app))], [logs]);
  const allPiiTypes = useMemo(() => [...new Set(logs.flatMap(log => log.pii_entities.map(e => e.entity_type)))], [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const logDate = new Date(log.created_at.split(' ')[0]);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && logDate < start) return false;
      if (end && logDate > end) return false;
      if (selectedSources.length > 0 && !selectedSources.includes(log.source_app)) return false;
      if (status) {
        const acceptedStatus = log.user_accepted ? 'Accepted' : 'Rejected';
        if (acceptedStatus !== status) return false;
      }
      if (piiTypes.length > 0 && !piiTypes.some(pt => log.pii_entities.some(e => e.entity_type === pt))) return false;

      return true;
    });
  }, [logs, startDate, endDate, selectedSources, status, piiTypes]);

  const acceptedCount = useMemo(() => filteredLogs.filter(log => log.user_accepted).length, [filteredLogs]);
  const rejectedCount = useMemo(() => filteredLogs.filter(log => !log.user_accepted).length, [filteredLogs]);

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
        source={selectedSources}
        piiTypes={piiTypes}
        status={status}
        sources={sources}
        allPiiTypes={allPiiTypes}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSourceChange={setSelectedSources}
        onPiiTypesChange={setPiiTypes}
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
