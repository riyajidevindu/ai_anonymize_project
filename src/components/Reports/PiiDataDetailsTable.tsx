import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  IconButton,
} from '@mui/material';
import { ExitToApp } from '@mui/icons-material';
import { PiiDataReportData } from '../../services/piiAnalyticsService';

interface PiiDataDetailsTableProps {
  data: PiiDataReportData[];
  onClose: () => void;
}

const PiiDataDetailsTable: React.FC<PiiDataDetailsTableProps> = ({ data, onClose }) => {
  return (
    <Box>
      <TableContainer component={Paper} sx={{ boxShadow: 3}}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ textAlign: 'center'}}>PII Type</TableCell>
              <TableCell sx={{ textAlign: 'center'}}>Detected Value</TableCell>
              <TableCell sx={{ textAlign: 'center'}}>Source Application</TableCell>
              <TableCell sx={{ textAlign: 'center'}}>User Input</TableCell>
              <TableCell sx={{ textAlign: 'center'}}>Anonymized Input</TableCell>
              <TableCell sx={{ textAlign: 'center'}}>Date</TableCell>
              <TableCell className="no-print" />
            </TableRow>
          </TableHead>
          <TableBody>
            {data.length > 0 ? (
              data.map((row, index) => (
                <TableRow key={index}>
                  <TableCell >{row.name}</TableCell>
                  <TableCell >{row.value}</TableCell>
                  <TableCell >{row.source_app}</TableCell>
                  <TableCell >{row.user_inputs}</TableCell>
                  <TableCell >{row.anonymized_inputs}</TableCell>
                  <TableCell >{new Date(row.created_at).toLocaleString()}</TableCell>
                  <TableCell className="no-print">
                    <IconButton onClick={onClose} >
                      <ExitToApp />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} sx={{ textAlign: 'center' }}>
                  No data related with this.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default PiiDataDetailsTable;
