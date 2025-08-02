import React, { useState, useEffect, useRef } from 'react';
import { Typography, Box, Card, CardContent } from '@mui/material';
import { useReactToPrint } from 'react-to-print';
import { invoke } from '@tauri-apps/api/core';
import LogFilters from '../DetectionLogs/LogFilters';
import ReportToolbar from './ReportToolbar';
import PiiDataDetailsTable from './PiiDataDetailsTable';
import PiiSummaryTable from './PiiSummaryTable';
import { getPiiDataReport, PiiDataReportData, getSourceApps, getPiiAnalyticsData, PiiAnalyticsData } from '../../services/piiAnalyticsService';
import PiiDataPrintView from './PrintView/PiiDataPrintView';
import './PrintView/PrintView.css';

interface User {
  id: number;
  username: string;
  email: string;
}

const PiiDataReportPage: React.FC = () => {
  const [summaryData, setSummaryData] = useState<PiiAnalyticsData[]>([]);
  const [detailsData, setDetailsData] = useState<{ [key: string]: PiiDataReportData[] }>({});
  const [user, setUser] = useState<User | null>(null);
  const [allSources, setAllSources] = useState<string[]>([]);
  const [allPiiTypes, setAllPiiTypes] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [piiTypes, setPiiTypes] = useState<string[]>([]);
  const [expandedPiiTypes, setExpandedPiiTypes] = useState<string[]>([]);
  const [printSummaryData, setPrintSummaryData] = useState<PiiAnalyticsData[]>([]);
  const [printDetailsData, setPrintDetailsData] = useState<{ [key: string]: PiiDataReportData[] }>({});

  const componentRef = useRef<HTMLDivElement>(null);
  const [printRef, setPrintRef] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const storedToken = localStorage.getItem('sessionToken');
        if (storedToken) {
          const userData = await invoke<User>('validate_session', {
            token: storedToken,
          });
          setUser(userData);
        }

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

  const printFunction = useReactToPrint({
    contentRef: { current: printRef },
    documentTitle: `PII_Data_Report_${new Date().toISOString().slice(0, 10)}`,
    onAfterPrint: async () => {
      if (user) {
        try {
          const reportTitle = `PII_Data_Report_${new Date().toISOString().slice(0, 10)}`;
          const reportDescription = `Report from ${startDate || 'start'} to ${endDate || 'end'} for sources: ${selectedSources.join(', ') || 'all'} and PII types: ${piiTypes.join(', ') || 'all'}`;

          await invoke('create_report', {
            newReport: {
              user_id: user.id,
              report_type_id: 1,
              report_title: reportTitle,
              report_description: reportDescription,
            },
          });
        } catch (error) {
          console.error('Failed to create report:', error);
        }
      }
      setPrintSummaryData([]);
      setPrintDetailsData({});
      setPrintRef(null);
    },
  });

  useEffect(() => {
    if (printRef && printSummaryData.length > 0) {
      // Use a small delay to ensure the DOM is fully rendered
      const timeoutId = setTimeout(() => {
        printFunction();
      }, 200);

      return () => clearTimeout(timeoutId);
    }
  }, [printRef, printSummaryData, printFunction]);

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

  const handlePrintClick = () => {
    if (summaryData.length === 0) {
      alert("No data available to print with the current filters");
      return;
    }

    const detailsToPrint: { [key: string]: PiiDataReportData[] } = {};
    expandedPiiTypes.forEach(piiType => {
      if (detailsData[piiType]) {
        detailsToPrint[piiType] = detailsData[piiType];
      }
    });

    setPrintDetailsData(detailsToPrint);
    setPrintSummaryData(summaryData); // This triggers the render and the print effect
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
        PII Data Report
      </Typography>

      <Card sx={{ mb: 2 }} className="no-print">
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

      <ReportToolbar onPrint={handlePrintClick} onViewAll={handleViewAll} />

      <Box ref={componentRef}>
        <Card sx={{ mb: 3, boxShadow: 3 }}>
          <CardContent>
            <PiiSummaryTable data={summaryData} onViewMore={handleViewMore} />
          </CardContent>
        </Card>
        {expandedPiiTypes.map((piiType) => (
          <Card key={piiType} sx={{ mb: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ textAlign: 'center', mb: 2 }}>
                Details for {piiType}
              </Typography>
              <PiiDataDetailsTable
                data={detailsData[piiType] || []}
                onClose={() => handleCloseDetailsTable(piiType)}
              />
            </CardContent>
          </Card>
        ))}
      </Box>

      <div style={{ display: 'none' }}>
        {printSummaryData.length > 0 && (
          <PiiDataPrintView
            ref={setPrintRef}
            summaryData={printSummaryData}
            detailsData={printDetailsData}
            startDate={startDate}
            endDate={endDate}
            selectedSources={selectedSources}
            piiTypes={piiTypes}
            userName={user?.username || 'N/A'}
          />
        )}
      </div>
    </Box>
  );
};

export default PiiDataReportPage;
