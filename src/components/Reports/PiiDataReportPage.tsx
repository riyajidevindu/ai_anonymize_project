import React, { useState, useEffect, useRef } from 'react';
import { Typography, Box } from '@mui/material';
import LogFilters from '../DetectionLogs/LogFilters';
import ReportToolbar from './ReportToolbar';
import PiiDataDetailsTable from './PiiDataDetailsTable';
import PiiSummaryTable from './PiiSummaryTable';
import { getPiiDataReport, PiiDataReportData, getSourceApps, getPiiAnalyticsData, PiiAnalyticsData } from '../../services/piiAnalyticsService';

const PiiDataReportPage: React.FC = () => {
  const [summaryData, setSummaryData] = useState<PiiAnalyticsData[]>([]);
  const [detailsData, setDetailsData] = useState<{ [key: string]: PiiDataReportData[] }>({});
  const [allSources, setAllSources] = useState<string[]>([]);
  const [allPiiTypes, setAllPiiTypes] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [piiTypes, setPiiTypes] = useState<string[]>([]);
  const [expandedPiiTypes, setExpandedPiiTypes] = useState<string[]>([]);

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
    const fetchSummaryData = async () => {
      try {
        const data = await getPiiAnalyticsData(selectedSources, startDate, endDate);
        setSummaryData(data);
      } catch (error) {
        console.error('Failed to fetch PII summary data:', error);
      }
    };

    fetchSummaryData();
  }, [selectedSources, startDate, endDate]);

  const handleViewMore = async (piiType: string) => {
    if (expandedPiiTypes.includes(piiType)) {
      setExpandedPiiTypes(expandedPiiTypes.filter(t => t !== piiType));
    } else {
      try {
        const data = await getPiiDataReport(selectedSources, [piiType], startDate, endDate);
        setDetailsData(prevData => ({ ...prevData, [piiType]: data }));
        setExpandedPiiTypes([...expandedPiiTypes, piiType]);
      } catch (error) {
        console.error('Failed to fetch PII data report:', error);
      }
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Print</title>');
      printWindow.document.write('<style>@media print { .no-print { display: none; } }</style>');
      printWindow.document.write('</head><body>');
      if (componentRef.current) {
        printWindow.document.write(componentRef.current.innerHTML);
      }
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.print();
    }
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
        <PiiSummaryTable data={summaryData} onViewMore={handleViewMore} />
        {expandedPiiTypes.map(piiType => (
          <Box key={piiType} sx={{ mt: 2 }}>
            <Typography variant="h6">{piiType} Details</Typography>
            <PiiDataDetailsTable data={detailsData[piiType] || []} />
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default PiiDataReportPage;
