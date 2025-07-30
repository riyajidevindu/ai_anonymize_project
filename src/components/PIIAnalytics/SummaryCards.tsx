import React, { useEffect, useState } from 'react';
import { Typography, Box, Paper } from '@mui/material';

interface StatCardProps {
  title: string;
  value: number;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, color }) => {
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

  return (
    <Paper sx={{ p: 2, textAlign: 'center', boxShadow: 3, transition: 'transform 0.3s', '&:hover': { transform: 'scale(1.05)' } }}>
      <Typography variant="h4" sx={{ color }}>{count}</Typography>
      <Typography variant="subtitle1">{title}</Typography>
    </Paper>
  );
};

interface SummaryCardsProps {
  totalDetections: number;
  piiCategories: number;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ totalDetections, piiCategories }) => (
  <Box sx={{ mb: 3 }}>
    <Box
      display="grid"
      gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }}
      gap={3}
    >
      <StatCard title="Total Detections" value={totalDetections} color="primary.main" />
      <StatCard title="PII Categories" value={piiCategories} color="secondary.main" />
    </Box>
  </Box>
);

export default SummaryCards;
