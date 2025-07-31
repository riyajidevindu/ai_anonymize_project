import React, { useState, useEffect, useRef } from 'react';
import { Typography, Box, Card, CardContent, Accordion, AccordionSummary, AccordionDetails} from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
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
        const filteredData = piiTypes.length > 0 ? data.filter(d => piiTypes.includes(d.name)) : data;
        setSummaryData(filteredData);
      } catch (error) {
        console.error('Failed to fetch PII summary data:', error);
      }
    };

    fetchSummaryData();
  }, [selectedSources, startDate, endDate, piiTypes]);

  useEffect(() => {
    const fetchDetailsData = async () => {
      if (expandedPiiTypes.length > 0) {
        try {
          const requests = expandedPiiTypes.map(piiType =>
            getPiiDataReport(selectedSources, [piiType], startDate, endDate)
          );
          const results = await Promise.all(requests);
          const newDetailsData = expandedPiiTypes.reduce((acc, piiType, index) => {
            acc[piiType] = results[index];
            return acc;
          }, {} as { [key: string]: PiiDataReportData[] });
          setDetailsData(newDetailsData);
        } catch (error) {
          console.error('Failed to fetch PII data report:', error);
        }
      }
    };

    fetchDetailsData();
  }, [selectedSources, startDate, endDate, expandedPiiTypes]);

  const handleViewMore = (piiType: string) => {
    const newExpandedPiiTypes = expandedPiiTypes.includes(piiType)
      ? expandedPiiTypes.filter(t => t !== piiType)
      : [...expandedPiiTypes, piiType];

    setExpandedPiiTypes(newExpandedPiiTypes);
  };

  const handleCloseDetailsTable = (piiType: string) => {
    setExpandedPiiTypes(expandedPiiTypes.filter(t => t !== piiType));
  };

  const handleViewAll = async () => {
    if (expandedPiiTypes.length === summaryData.length) {
      setExpandedPiiTypes([]);
    } else {
      const allPiiTypes = summaryData.map(d => d.name);
      setExpandedPiiTypes(allPiiTypes);

      try {
        const requests = allPiiTypes.map(piiType =>
          getPiiDataReport(selectedSources, [piiType], startDate, endDate)
        );
        const results = await Promise.all(requests);
        const newDetailsData = allPiiTypes.reduce((acc, piiType, index) => {
          acc[piiType] = results[index];
          return acc;
        }, {} as { [key: string]: PiiDataReportData[] });
        setDetailsData(newDetailsData);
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

      <Card sx={{ mb: 2 }}>
        <CardContent>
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
        </CardContent>
      </Card>

      <ReportToolbar onPrint={handlePrint} onViewAll={handleViewAll} />

      <Box ref={componentRef}>
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <PiiSummaryTable data={summaryData} onViewMore={handleViewMore} />
          </CardContent>
        </Card>
        {expandedPiiTypes.map(piiType => (
          <Accordion key={piiType} defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="h6">{piiType} Details</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <PiiDataDetailsTable
                data={detailsData[piiType] || []}
                onClose={() => handleCloseDetailsTable(piiType)}
              />
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </Box>
  );
};

export default PiiDataReportPage;
