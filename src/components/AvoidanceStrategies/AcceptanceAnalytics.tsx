import React from 'react';
import { Typography, Box, Paper } from '@mui/material';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface AcceptanceAnalyticsProps {
  accepted: number;
  rejected: number;
}

const COLORS = ['#00C49F', '#FF8042']; // Green for accepted, Red for rejected

const AcceptanceAnalytics: React.FC<AcceptanceAnalyticsProps> = ({ accepted, rejected }) => {
  const data = [
    { name: 'Accepted', value: accepted },
    { name: 'Rejected', value: rejected },
  ];

  return (
    <Paper sx={{ p: 2, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center', boxShadow: 3, mb: 3 }}>
      <Box sx={{ flex: 1, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>Suggestion Acceptance</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <Box>
            <Typography variant="h3" color="success.main">{accepted}</Typography>
            <Typography variant="body1">Accepted</Typography>
          </Box>
          <Box>
            <Typography variant="h3" color="error.main">{rejected}</Typography>
            <Typography variant="body1">Rejected</Typography>
          </Box>
        </Box>
      </Box>
      <Box sx={{ flex: 1, minHeight: 200, width: '100%' }}>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              isAnimationActive={true}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
};

export default AcceptanceAnalytics;
