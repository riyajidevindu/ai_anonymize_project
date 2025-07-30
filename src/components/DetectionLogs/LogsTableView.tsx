import React from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { UserPrompt as Log } from '../../services/avoidanceStrategyService';

const LogsTableView: React.FC<{ logs: Log[] }> = ({ logs }) => (
  <Paper sx={{ width: '100%', overflow: 'hidden' }}>
    <Box sx={{ width: '100%', overflowX: 'auto' }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell>Date/Time</TableCell>
            <TableCell>Source</TableCell>
            <TableCell>Detected PII</TableCell>
            <TableCell>Input Prompt</TableCell>
            <TableCell>Anonymized Prompt</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {logs.map((log) => (
            <TableRow hover key={log.id}>
              <TableCell>{log.created_at}</TableCell>
              <TableCell>{log.source_app}</TableCell>
              <TableCell>{log.pii_types.join(', ')}</TableCell>
              <TableCell>{log.user_inputs}</TableCell>
              <TableCell>{log.anonymized_inputs || ''}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  </Paper>
);

export default LogsTableView;
