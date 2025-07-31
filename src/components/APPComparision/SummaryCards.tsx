import React, { useEffect, useState } from 'react';
import { Typography, Box, Paper } from '@mui/material';
import AppComparisionWidget from '../Dashboard/AppComparisionWidget';
interface StatCardProps {
  title: string;
  value: number;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, color }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 1000; // 1 second
    const stepTime = 10; 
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
  appCategories: number;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ appCategories }) => (
    <Paper sx={{ p: 2, minHeight: 300, width: '100%', height: 200, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center', boxShadow: 3, mb: 3 }}>
        <Box sx={{ flex: 1, textAlign: 'center', pl: 10 }}
        display="grid"
        gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }}
        gap={3}
        >
        <StatCard title="Total No. of Applications" value={appCategories} color="secondary.main" />
        </Box>

        <Box sx={{ 
            width: '70%', 
            height: 'calc(100% - 40px)', 
            minHeight: 250
        }}>
            <AppComparisionWidget />
        </Box>
     
  </Paper>
);

export default SummaryCards;
