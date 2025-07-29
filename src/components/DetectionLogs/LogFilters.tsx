import React from 'react';
import { Box, Paper, TextField, Select, MenuItem, InputLabel, FormControl } from '@mui/material';

interface LogFiltersProps {
  startDate: string;
  endDate: string;
  source: string;
  piiType: string;
  sources: string[];
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onSourceChange: (source: string) => void;
  onPiiTypeChange: (piiType: string) => void;
}

const LogFilters: React.FC<LogFiltersProps> = ({
  startDate,
  endDate,
  source,
  piiType,
  sources,
  onStartDateChange,
  onEndDateChange,
  onSourceChange,
  onPiiTypeChange,
}) => (
  <Paper sx={{ p: 2, mb: 3, boxShadow: 3 }}>
    <Box
      display="grid"
      gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }}
      gap={2}
    >
      <TextField
        label="Start Date"
        type="date"
        fullWidth
        value={startDate}
        onChange={(e) => onStartDateChange(e.target.value)}
        InputLabelProps={{ shrink: true }}
      />
      <TextField
        label="End Date"
        type="date"
        fullWidth
        value={endDate}
        onChange={(e) => onEndDateChange(e.target.value)}
        InputLabelProps={{ shrink: true }}
      />
      <FormControl fullWidth>
        <InputLabel>Source</InputLabel>
        <Select
          value={source}
          label="Source"
          onChange={(e) => onSourceChange(e.target.value)}
        >
          <MenuItem value=""><em>All</em></MenuItem>
          {sources.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </Select>
      </FormControl>
      <TextField
        label="PII Type"
        fullWidth
        value={piiType}
        onChange={(e) => onPiiTypeChange(e.target.value)}
      />
    </Box>
  </Paper>
);

export default LogFilters;
