import React from 'react';
import { Box, Paper, TextField, Select, MenuItem, InputLabel, FormControl, Checkbox, ListItemText } from '@mui/material';

interface LogFiltersProps {
  startDate: string;
  endDate: string;
  source: string[];
  piiTypes?: string[]; // Optional piiTypes filter
  status?: string; // Optional status filter
  sources: string[];
  allPiiTypes?: string[]; // Optional allPiiTypes
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onSourceChange: (source: string[]) => void;
  onPiiTypesChange?: (piiTypes: string[]) => void; // Optional piiTypes change handler
  onStatusChange?: (status: string) => void; // Optional status change handler
}

const LogFilters: React.FC<LogFiltersProps> = ({
  startDate,
  endDate,
  source,
  piiTypes,
  status,
  sources,
  allPiiTypes,
  onStartDateChange,
  onEndDateChange,
  onSourceChange,
  onPiiTypesChange,
  onStatusChange,
}) => (
  <Paper sx={{ p: 2, mb: 3, boxShadow: 3 }}>
    <Box
      display="grid"
      gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr', md: `repeat(${[onPiiTypesChange, onStatusChange].filter(Boolean).length + 3}, 1fr)` }}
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
          multiple
          value={source}
          label="Source"
          onChange={(e) => onSourceChange(e.target.value as string[])}
          renderValue={(selected) => (selected as string[]).join(', ')}
        >
          {sources.map(s => (
            <MenuItem key={s} value={s}>
              <Checkbox checked={source.indexOf(s) > -1} />
              <ListItemText primary={s} />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {onPiiTypesChange && allPiiTypes && piiTypes && (
        <FormControl fullWidth>
          <InputLabel>PII Types</InputLabel>
          <Select
            multiple
            value={piiTypes}
            label="PII Types"
            onChange={(e) => onPiiTypesChange(e.target.value as string[])}
            renderValue={(selected) => (selected as string[]).join(', ')}
          >
            {allPiiTypes.map(pt => (
              <MenuItem key={pt} value={pt}>
                <Checkbox checked={piiTypes.indexOf(pt) > -1} />
                <ListItemText primary={pt} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
      {onStatusChange && (
        <FormControl fullWidth>
          <InputLabel>Status</InputLabel>
          <Select
            value={status}
            label="Status"
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <MenuItem value=""><em>All</em></MenuItem>
            <MenuItem value="Accepted">Accepted</MenuItem>
            <MenuItem value="Rejected">Rejected</MenuItem>
          </Select>
        </FormControl>
      )}
    </Box>
  </Paper>
);

export default LogFilters;
