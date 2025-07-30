import React, { useEffect, useState } from 'react';
import { Typography, Table, TableBody, TableCell, TableHead, TableRow, Paper } from '@mui/material';
import { getAvoidanceLogs, UserPrompt } from '../../services/avoidanceStrategyService';

const DetectionLogsWidget: React.FC = () => {
  const [recentRows, setRecentRows] = useState<UserPrompt[]>([]);

  useEffect(() => {
    const fetchRecentLogs = async () => {
      try {
        const logs = await getAvoidanceLogs();
        setRecentRows(logs.slice(0, 2)); // Get the first two rows (since they are sorted by date descending)
      } catch (error) {
        console.error('Failed to fetch recent logs:', error);
      }
    };

    fetchRecentLogs();
  }, []);

  return (
    <React.Fragment>
      <Typography component="h2" variant="h6" color="primary" gutterBottom>
        Recent Detection Logs
      </Typography>
      <Paper sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Normal Prompt</TableCell>
              <TableCell>Anonymized Prompt</TableCell>
              <TableCell>Detected PII Types</TableCell>
              <TableCell>Source</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {recentRows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.created_at}</TableCell>
                <TableCell>{row.user_inputs}</TableCell>
                <TableCell>{row.anonymized_inputs || ''}</TableCell>
                <TableCell>{row.pii_entities.map(e => e.entity_type).join(', ')}</TableCell>
                <TableCell>{row.source_app}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </React.Fragment>
  );
};

export default DetectionLogsWidget;
