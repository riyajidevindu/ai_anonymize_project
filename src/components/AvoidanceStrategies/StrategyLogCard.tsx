import React, { useState, forwardRef } from 'react';
import { Typography, Box, Paper, Card, CardContent, Button, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Slide } from '@mui/material';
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

const StrategyLogCard: React.FC<{ log: StrategyLog }> = ({ log }) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <Box>
      <Card 
        onClick={handleOpen}
        sx={{
          p: 2,
          cursor: 'pointer',
          boxShadow: '0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23)',
      transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
      '&:hover': {
        transform: 'scale(1.02)',
        boxShadow: '0 14px 28px rgba(0,0,0,0.25), 0 10px 10px rgba(0,0,0,0.22)',
      },
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            {log.created_at} - {log.source_app}
          </Typography>
          <Typography variant="body2" color={log.user_accepted ? 'success.main' : 'error.main'}>
            {log.user_accepted ? 'Accepted' : 'Rejected'}
          </Typography>
        </Box>
        <Box mt={2}>
          <Typography variant="subtitle1" gutterBottom>Input Prompt</Typography>
          <Paper variant="outlined" sx={{ p: 1, backgroundColor: 'action.hover' }}>
            <Typography variant="body2">{log.user_inputs}</Typography>
          </Paper>
        </Box>
        <Box mt={2}>
          <Typography variant="subtitle1" gutterBottom>Anonymized Prompt</Typography>
          <Paper variant="outlined" sx={{ p: 1, backgroundColor: 'action.hover' }}>
            <Typography variant="body2" color="success.main">{log.anonymized_inputs || ''}</Typography>
          </Paper>
        </Box>
        <Box mt={2}>
          <Typography variant="subtitle1">Detected PII Types:</Typography>
          <Typography variant="body2" color="error.main">
            {log.pii_entities.map(e => e.entity_type).join(', ')}
          </Typography>
        </Box>
      </CardContent>
    </Card>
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
  </Box>
  );
};

export default StrategyLogCard;
