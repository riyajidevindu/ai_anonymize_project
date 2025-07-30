import React from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { UserPrompt as StrategyLog } from '../../services/avoidanceStrategyService';

const StrategyLogsTableView: React.FC<{ logs: StrategyLog[] }> = ({ logs }) => (
  <Paper sx={{ width: '100%', overflow: 'hidden' }}>
    <Box sx={{ width: '100%', overflowX: 'auto' }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            <TableCell>Date/Time</TableCell>
            <TableCell>Source</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Input Prompt</TableCell>
            <TableCell>Anonymized Prompt</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {logs.map((log) => (
            <TableRow hover key={log.id}>
              <TableCell>{log.created_at}</TableCell>
              <TableCell>{log.source_app}</TableCell>
              <TableCell>
                <Typography variant="body2" color={log.user_accepted ? 'success.main' : 'error.main'}>
                  {log.user_accepted ? 'Accepted' : 'Rejected'}
                </Typography>
              </TableCell>
              <TableCell>{log.user_inputs}</TableCell>
              <TableCell>{log.anonymized_inputs || ''}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  </Paper>
);

export default StrategyLogsTableView;
