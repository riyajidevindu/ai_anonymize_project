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
  Typography,
} from '@mui/material';
import { PiiAnalyticsData } from '../../services/piiAnalyticsService';

interface PiiSummaryTableProps {
  data: PiiAnalyticsData[];
  onViewMore: (piiType: string) => void;
}

const PiiSummaryTable: React.FC<PiiSummaryTableProps> = ({ data, onViewMore }) => {
  return (
    <TableContainer component={Paper} sx={{ boxShadow: 3}}>
      <Typography variant="h6" sx={{ textAlign: 'center', p: 2 }}>
        PII Data Summary
      </Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ textAlign: 'center'}}>PII Type</TableCell>
            <TableCell sx={{ textAlign: 'center'}}>Count</TableCell>
            <TableCell sx={{ textAlign: 'center'}}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length > 0 ? (
            data.map((row, index) => (
              <TableRow key={index}>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.value}</TableCell>
                <TableCell className="no-print" sx={{ textAlign: 'center' }}>
                  <Button variant="contained" onClick={() => onViewMore(row.name)}>
                    View More
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3} sx={{ textAlign: 'center' }}>
                No data related with this.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default PiiSummaryTable;
