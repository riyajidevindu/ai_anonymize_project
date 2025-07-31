import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
} from '@mui/material';
import { PiiDataReportData } from '../../services/piiAnalyticsService';

interface PiiDataDetailsTableProps {
  data: PiiDataReportData[];
}

const PiiDataDetailsTable: React.FC<PiiDataDetailsTableProps> = ({ data }) => {
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Detailed PII Data Report
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>PII Type</TableCell>
              <TableCell>Detected Value</TableCell>
              <TableCell>Source Application</TableCell>
              <TableCell>User Input</TableCell>
              <TableCell>Anonymized Input</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.value}</TableCell>
                <TableCell>{row.source_app}</TableCell>
                <TableCell>{row.user_inputs}</TableCell>
                <TableCell>{row.anonymized_inputs}</TableCell>
                <TableCell>{new Date(row.created_at).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default PiiDataDetailsTable;
