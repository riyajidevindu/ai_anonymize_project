import React, { useState, forwardRef } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Slide } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { UserPrompt as StrategyLog } from '../../services/avoidanceStrategyService';

const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const StrategyLogTableRow: React.FC<{ log: StrategyLog }> = ({ log }) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <React.Fragment>
      <TableRow hover onClick={handleOpen} key={log.id} sx={{ cursor: 'pointer' }}>
        <TableCell>{log.created_at}</TableCell>
        <TableCell>{log.source_app}</TableCell>
        <TableCell>
          <Typography variant="body2" color={log.user_accepted ? 'success.main' : 'error.main'}>
            {log.user_accepted ? 'Accepted' : 'Rejected'}
          </Typography>
        </TableCell>
        <TableCell>{log.user_inputs}</TableCell>
        <TableCell>{log.anonymized_inputs || ''}</TableCell>
        <TableCell>{log.pii_entities.map(e => e.entity_type).join(', ')}</TableCell>
      </TableRow>
      <Dialog
        onClose={handleClose}
        open={open}
        TransitionComponent={Transition}
        PaperProps={{
          sx: {
            borderRadius: '12px',
            boxShadow: '0 19px 38px rgba(0,0,0,0.30), 0 15px 12px rgba(0,0,0,0.22)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', borderBottom: '1px solid #eee' }}>
          Detected PII Details
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ width: '100%', minWidth: 400, p: 1 }}>
            {log.pii_entities.map((entity) => (
              <Paper key={entity.id} elevation={2} sx={{ p: 2, mb: 2, borderRadius: '8px' }}>
                <Chip label={entity.entity_type.toUpperCase()} color="primary" size="small" sx={{ mb: 1, fontWeight: 'bold' }} />
                <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>
                  {entity.entity_value}
                </Typography>
              </Paper>
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid #eee' }}>
          <Button onClick={handleClose} variant="contained">Close</Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
};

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
            <TableCell>Detected PII</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {logs.map((log) => (
            <StrategyLogTableRow key={log.id} log={log} />
          ))}
        </TableBody>
      </Table>
    </Box>
  </Paper>
);

export default StrategyLogsTableView;
