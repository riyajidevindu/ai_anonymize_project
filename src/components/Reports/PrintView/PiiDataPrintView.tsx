import React from 'react';
import { Typography, Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { PiiAnalyticsData, PiiDataReportData } from '../../../services/piiAnalyticsService';
import './PrintView.css';

interface PiiDataPrintViewProps {
  summaryData: PiiAnalyticsData[];
  detailsData: { [key: string]: PiiDataReportData[] };
  startDate: string;
  endDate: string;
  selectedSources: string[];
  piiTypes: string[];
}

const PiiDataPrintView = React.forwardRef<HTMLDivElement, PiiDataPrintViewProps>(({
  summaryData,
  detailsData,
  startDate,
  endDate,
  selectedSources,
  piiTypes,
}, ref) => {
  return (
    <div className="print-container" ref={ref}>
      <Typography variant="h4" gutterBottom className="print-header">
        PII Data Report
      </Typography>

      <Box className="filter-summary">
        <Typography variant="h6" className="section-header">Filter Criteria</Typography>
        <Typography><strong>Date Range:</strong> {startDate || 'Not Specified'} to {endDate || 'Not Specified'}</Typography>
        <Typography><strong>Sources:</strong> {selectedSources.length > 0 ? selectedSources.join(', ') : 'All'}</Typography>
        <Typography><strong>PII Types:</strong> {piiTypes.length > 0 ? piiTypes.join(', ') : 'All'}</Typography>
      </Box>

      <Box className="table-section">
        <Typography variant="h6" className="section-header">PII Summary</Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>PII Type</strong></TableCell>
                <TableCell align="right"><strong>Count</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {summaryData.map((row) => (
                <TableRow key={row.name}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell align="right">{row.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {Object.keys(detailsData).map((piiType) => (
        <Box key={piiType} className="table-section">
          <Typography variant="h6" className="section-header">Details for {piiType}</Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Content</strong></TableCell>
                  <TableCell><strong>Source App</strong></TableCell>
                  <TableCell><strong>Timestamp</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {detailsData[piiType].map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>{row.user_inputs}</TableCell>
                    <TableCell>{row.source_app}</TableCell>
                    <TableCell>{new Date(row.created_at).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ))}
    </div>
  );
});

export default PiiDataPrintView;
