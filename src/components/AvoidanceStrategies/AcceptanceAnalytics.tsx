import React, { useEffect, useState } from 'react';
import { Typography, Box, Paper } from '@mui/material';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface AcceptanceAnalyticsProps {
  accepted: number;
  rejected: number;
}

const COLORS = ['#00C49F', '#FF8042']; // Green for accepted, Red for rejected

const AnimatedCounter: React.FC<{ value: number; color: string }> = ({ value, color }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 1000; // 1 second
    const stepTime = 10; // update every 10ms
    const steps = duration / stepTime;
    const increment = value / steps;

    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(current));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  return <Typography variant="h3" sx={{ color }}>{count}</Typography>;
};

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
            <AnimatedCounter value={accepted} color="success.main" />
            <Typography variant="body1">Accepted</Typography>
          </Box>
          <Box>
            <AnimatedCounter value={rejected} color="error.main" />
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
