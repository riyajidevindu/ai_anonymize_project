import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
} from '@mui/material';
import { PiiAnalyticsData } from '../../services/piiAnalyticsService';

interface PiiSummaryTableProps {
  data: PiiAnalyticsData[];
  onViewMore: (piiType: string) => void;
}

const PiiSummaryTable: React.FC<PiiSummaryTableProps> = ({ data, onViewMore }) => {
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>PII Type</TableCell>
            <TableCell>Count</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((row, index) => (
            <TableRow key={index}>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.value}</TableCell>
              <TableCell className="no-print">
                <Button variant="contained" onClick={() => onViewMore(row.name)}>
                  View More
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default PiiSummaryTable;
