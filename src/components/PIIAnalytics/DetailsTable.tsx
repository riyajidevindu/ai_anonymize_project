import React, { useState, forwardRef } from 'react';
import {
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Slide,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { getPiiValuesByType } from '../../services/piiAnalyticsService';

interface DetailsTableProps {
  data: { name: string; count: number }[];
  filters: {
    sources: string[];
    startDate: string;
    endDate: string;
  };
}

const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const DetailsTableRow: React.FC<{ row: { name: string; count: number }; filters: DetailsTableProps['filters'] }> = ({ row, filters }) => {
  const [open, setOpen] = useState(false);
  const [piiValues, setPiiValues] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    if (open) return;

    setLoading(true);
    setOpen(true);
    try {
      const values = await getPiiValuesByType(row.name, filters.sources, filters.startDate, filters.endDate);
      setPiiValues(values);
    } catch (error) {
      console.error(`Failed to fetch values for ${row.name}`, error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => setOpen(false);

  return (
    <React.Fragment>
      <TableRow hover onClick={handleOpen} key={row.name} sx={{ cursor: 'pointer' }}>
        <TableCell component="th" scope="row">
          {row.name}
        </TableCell>
        <TableCell align="right">{row.count}</TableCell>
        <TableCell align="center">
          <Button variant="outlined" size="small" onClick={(e) => { e.stopPropagation(); handleOpen(); }}>
            View Values
          </Button>
        </TableCell>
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
          Detected Values for "{row.name}"
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ width: '100%', minWidth: 400, p: 1, minHeight: 100, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {loading ? (
              <CircularProgress />
            ) : (
              <List sx={{ width: '100%', maxHeight: 300, overflow: 'auto' }}>
                {piiValues.length > 0 ? piiValues.map((value, index) => (
                  <ListItem key={index} divider>
                    <ListItemText primary={value} />
                  </ListItem>
                )) : <Typography>No values found for the selected filters.</Typography>}
              </List>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid #eee' }}>
          <Button onClick={handleClose} variant="contained">Close</Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
};


const DetailsTable: React.FC<DetailsTableProps> = ({ data, filters }) => (
  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
    <Paper sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
        Detection Details
      </Typography>
      <TableContainer sx={{ flex: 1 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>PII Category</TableCell>
              <TableCell align="right">Detections</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row) => (
              <DetailsTableRow key={row.name} row={row} filters={filters} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  </Box>
);

export default DetailsTable;
