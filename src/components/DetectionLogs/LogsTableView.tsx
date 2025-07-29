import React from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { Log } from './LogCard'; // Import the shared Log type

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
              <TableCell>{log.dateTime}</TableCell>
              <TableCell>{log.source}</TableCell>
              <TableCell>{log.piiTypes}</TableCell>
              <TableCell>{log.inputPrompt}</TableCell>
              <TableCell>{log.anonymizedPrompt}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  </Paper>
);

export default LogsTableView;
