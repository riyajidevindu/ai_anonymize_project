import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Typography, Box, Paper } from '@mui/material';
import LogFilters from '../DetectionLogs/LogFilters';
import ReportToolbar from './ReportToolbar';
import PiiDataDetailsTable from './PiiDataDetailsTable';
import { getPiiDataReport, PiiDataReportData, getSourceApps, getPiiAnalyticsData } from '../../services/piiAnalyticsService';

const PiiDataReportPage: React.FC = () => {
  const [reportData, setReportData] = useState<PiiDataReportData[]>([]);
  const [allSources, setAllSources] = useState<string[]>([]);
  const [allPiiTypes, setAllPiiTypes] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [piiTypes, setPiiTypes] = useState<string[]>([]);

  const componentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [sources, piiAnalytics] = await Promise.all([
          getSourceApps(),
          getPiiAnalyticsData([], '', ''),
        ]);
        setAllSources(sources);
        setAllPiiTypes([...new Set(piiAnalytics.map(p => p.name))]);
      } catch (error) {
        console.error('Failed to fetch initial data:', error);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getPiiDataReport(selectedSources, piiTypes, startDate, endDate);
        setReportData(data);
      } catch (error) {
        console.error('Failed to fetch PII data report:', error);
      }
    };

    fetchData();
  }, [selectedSources, piiTypes, startDate, endDate]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
        PII Data Report
      </Typography>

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

      <ReportToolbar onPrint={handlePrint} />

      <Box ref={componentRef}>
        <PiiDataDetailsTable data={reportData} />
      </Box>
    </Box>
  );
};

export default PiiDataReportPage;
