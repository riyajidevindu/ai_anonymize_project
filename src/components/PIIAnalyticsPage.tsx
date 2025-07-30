import React, { useState, useMemo, useEffect } from 'react';
import { Typography, Box, Paper } from '@mui/material';
import DetailsTable from './PIIAnalytics/DetailsTable';
import LogFilters from './DetectionLogs/LogFilters'; // Reusing the filters
import SummaryCards from './PIIAnalytics/SummaryCards';
import Charts from './PIIAnalytics/Charts';
import { getPiiAnalyticsData, PiiAnalyticsData, getSourceApps } from '../services/piiAnalyticsService';

const PIIAnalyticsPage: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<PiiAnalyticsData[]>([]);
  const [allSources, setAllSources] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [piiTypes, setPiiTypes] = useState<string[]>([]);

  useEffect(() => {
    const fetchSources = async () => {
      try {
        const sourceData = await getSourceApps();
        setAllSources(sourceData);
      } catch (error) {
        console.error('Failed to fetch sources:', error);
      }
    };
    fetchSources();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getPiiAnalyticsData(selectedSources, startDate, endDate);
        setAnalyticsData(data);
      } catch (error) {
        console.error('Failed to fetch PII analytics data:', error);
      }
    };

    fetchData();
  }, [selectedSources, startDate, endDate]);

  const allPiiTypes = useMemo(() => [...new Set(analyticsData.map(data => data.name))], [analyticsData]);

  const chartData = useMemo(() => {
    return analyticsData
      .filter(data => piiTypes.length === 0 || piiTypes.includes(data.name))
      .map(data => ({ name: data.name, count: data.value }));
  }, [analyticsData, piiTypes]);

  const totalDetections = useMemo(() => chartData.reduce((acc, curr) => acc + curr.count, 0), [chartData]);
  const piiCategories = useMemo(() => new Set(chartData.map(data => data.name)).size, [chartData]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
        PII Analytics
      </Typography>
      
      <SummaryCards totalDetections={totalDetections} piiCategories={piiCategories} />

      <LogFilters
        startDate={startDate}
        endDate={endDate}
        source={selectedSources}
        piiTypes={piiTypes}
        sources={allSources}
        allPiiTypes={allPiiTypes}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSourceChange={setSelectedSources}
        onPiiTypesChange={setPiiTypes}
      />

      <Paper sx={{ p: 2, height: 400, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
          PII Detections by Category
        </Typography>
        <Charts data={chartData} />
      </Paper>

      <DetailsTable
        data={chartData}
        filters={{
          sources: selectedSources,
          startDate,
          endDate,
        }}
      />
    </Box>
  );
};

export default PIIAnalyticsPage;
