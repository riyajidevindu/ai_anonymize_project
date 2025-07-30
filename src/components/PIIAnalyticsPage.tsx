import React, { useState, useMemo } from 'react';
import { Typography, Box, Paper } from '@mui/material';
import DetailsTable from './PIIAnalytics/DetailsTable';
import LogFilters from './DetectionLogs/LogFilters'; // Reusing the filters
import SummaryCards from './PIIAnalytics/SummaryCards';
import Charts from './PIIAnalytics/Charts';

const piiLogs = [
  { id: 1, dateTime: '2023-10-28 10:30:00', pii_type: 'Email', source_app: 'WebApp1' },
  { id: 2, dateTime: '2023-10-28 11:15:00', pii_type: 'Phone', source_app: 'MobileApp1' },
  { id: 3, dateTime: '2023-10-29 12:00:00', pii_type: 'Address', source_app: 'DesktopApp1' },
  { id: 4, dateTime: '2023-10-29 14:20:00', pii_type: 'IP Address', source_app: 'WebApp2' },
  { id: 5, dateTime: '2023-10-30 09:00:00', pii_type: 'Email', source_app: 'WebApp1' },
];

const PIIAnalyticsPage: React.FC = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [source, setSource] = useState('');
  const [piiTypes, setPiiTypes] = useState<string[]>([]);

  const sources = useMemo(() => [...new Set(piiLogs.map(log => log.source_app))], []);
  const allPiiTypes = useMemo(() => [...new Set(piiLogs.map(log => log.pii_type))], []);

  const filteredLogs = useMemo(() => {
    return piiLogs.filter(log => {
      const logDate = new Date(log.dateTime.split(' ')[0]);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && logDate < start) return false;
      if (end && logDate > end) return false;
      if (source && log.source_app !== source) return false;
      if (piiTypes.length > 0 && !piiTypes.includes(log.pii_type)) return false;

      return true;
    });
  }, [startDate, endDate, source, piiTypes]);

  const chartData = useMemo(() => {
    const counts = filteredLogs.reduce((acc, log) => {
      acc[log.pii_type] = (acc[log.pii_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [filteredLogs]);

  const totalDetections = useMemo(() => filteredLogs.length, [filteredLogs]);
  const piiCategories = useMemo(() => new Set(filteredLogs.map(log => log.pii_type)).size, [filteredLogs]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
        PII Analytics
      </Typography>
      
      <SummaryCards totalDetections={totalDetections} piiCategories={piiCategories} />

      <LogFilters
        startDate={startDate}
        endDate={endDate}
        source={source}
        piiTypes={piiTypes}
        sources={sources}
        allPiiTypes={allPiiTypes}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSourceChange={setSource}
        onPiiTypesChange={setPiiTypes}
      />

      <Paper sx={{ p: 2, height: 400, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
          PII Detections by Category
        </Typography>
        <Charts data={chartData} />
      </Paper>

      <DetailsTable data={chartData} />
    </Box>
  );
};

export default PIIAnalyticsPage;
