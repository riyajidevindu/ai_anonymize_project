import React from 'react';
import { Typography, Table, TableBody, TableCell, TableHead, TableRow, Paper } from '@mui/material';

const createData = (
  id: number, 
  date: string, 
  normalPrompt: string,
  anonymizedPrompt: string,
  piiTypes: string,
  source: string
) => {
  return { id, date, normalPrompt, anonymizedPrompt, piiTypes, source };
};

const rows = [
  createData(0, '2023-10-26', 'Hi, please send the report to my personal email, which is john.doe@example.com. Thanks!', 'Hi, please send the report to my personal email, which is [EMAIL]. Thanks!', 'Email', 'WebApp1'),
  createData(1, '2023-10-26', 'My old phone number was 555-1234, but you can now reach me at 555-5678 for any urgent matters.', 'My old phone number was [PHONE], but you can now reach me at [PHONE] for any urgent matters.', 'Phone', 'WebApp2'),
  createData(2, '2023-10-27', 'Please ship the package to 123 Main St, Anytown, USA. My credit card is 1234-5678-9012-3456.', 'Please ship the package to [ADDRESS]. My credit card is [CREDIT_CARD].', 'Address, Credit Card', 'MobileApp1'),
  createData(3, '2023-10-27', 'For verification, my SSN is 123-45-678 and my full name is Jane Doe. Please confirm receipt.', 'For verification, my SSN is [SSN] and my full name is [PERSON]. Please confirm receipt.', 'SSN, Person', 'DesktopApp1'),
];

const DetectionLogsWidget: React.FC = () => {
  const recentRows = rows.slice(-2); // Get the last two rows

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
                <TableCell>{row.date}</TableCell>
                <TableCell>{row.normalPrompt}</TableCell>
                <TableCell>{row.anonymizedPrompt}</TableCell>
                <TableCell>{row.piiTypes}</TableCell>
                <TableCell>{row.source}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </React.Fragment>
  );
};

export default DetectionLogsWidget;
