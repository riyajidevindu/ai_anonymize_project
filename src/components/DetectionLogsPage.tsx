import React, { useState, useMemo, useEffect } from 'react';
import { Typography, Box, ToggleButtonGroup, ToggleButton } from '@mui/material';
import LogCard from './DetectionLogs/LogCard';
import LogsTableView from './DetectionLogs/LogsTableView';
import LogFilters from './DetectionLogs/LogFilters';
import { getAvoidanceLogs, UserPrompt as Log } from '../services/avoidanceStrategyService';
import { listen } from '@tauri-apps/api/event';

const DetectionLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<Log[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [piiTypes, setPiiTypes] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const fetchedLogs = await getAvoidanceLogs();
        setLogs(fetchedLogs);
      } catch (error) {
        console.error("Failed to fetch detection logs", error);
      }
    };

    fetchLogs();

    const unlisten = listen('database-updated', () => {
      console.log('Database updated event received, refetching detection logs...');
      fetchLogs();
    });

    return () => {
      unlisten.then(f => f());
    };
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
      if (piiTypes.length > 0 && !piiTypes.some(pt => log.pii_entities.some(e => e.entity_type === pt))) return false;

      return true;
    });
  }, [logs, startDate, endDate, selectedSources, piiTypes]);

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
        source={selectedSources}
        piiTypes={piiTypes}
        sources={sources}
        allPiiTypes={allPiiTypes}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSourceChange={setSelectedSources}
        onPiiTypesChange={setPiiTypes}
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
