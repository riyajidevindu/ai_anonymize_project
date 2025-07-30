import React from 'react';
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
} from '@mui/material';

interface DetailsTableProps {
  data: { name: string; count: number }[];
}

const DetailsTable: React.FC<DetailsTableProps> = ({ data }) => (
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
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.name}>
                <TableCell component="th" scope="row">
                  {row.name}
                </TableCell>
                <TableCell align="right">{row.count}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  </Box>
);

export default DetailsTable;
