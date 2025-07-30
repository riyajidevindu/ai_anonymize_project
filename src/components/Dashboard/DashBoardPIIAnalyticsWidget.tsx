import React from 'react';
import { Typography, Box, Paper } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Email', count: 10 },
  { name: 'Phone', count: 3 },
  { name: 'Address', count: 2 },
  { name: 'Credit Card', count: 2 },
  { name: 'SSN', count: 1 },
  { name: 'Passport', count: 2 },
  { name: 'Driver\'s License', count: 3 },
  { name: 'IP Address', count: 1 },
  { name: 'MAC Address', count: 1 },
  { name: 'Bank Account', count: 1 },
];
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <Paper elevation={3} sx={{ p: 2, boxShadow: '0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23)' }}>
        <Typography variant="h6">{label}</Typography>
        <Typography variant="body1">{`Count : ${payload[0].value}`}</Typography>
      </Paper>
    );
  }
  return null;
};

const DashBoardPIIAnalyticsWidget: React.FC = () => {
  return (
    <React.Fragment>
      <Typography component="h2" variant="h6" color="primary" gutterBottom>
        PII Analytics
      </Typography>
      <Box sx={{ flexGrow: 1, height: '100%', overflowX: 'auto' }}>
        <ResponsiveContainer width={data.length > 5 ? data.length * 100 : '100%'} height="100%">
          <BarChart data={data}>
            <defs>
              <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={40} />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="count" fill="url(#colorUv)" />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </React.Fragment>
  );
};

export default DashBoardPIIAnalyticsWidget;
