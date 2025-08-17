import React, { useEffect, useState } from 'react';
import { Typography, Box, Paper } from '@mui/material';
import { getDashboardStats, DashboardStats } from '../../services/dashboardService';
import { listen } from '@tauri-apps/api/event';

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

const StatsWidget: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    total_prompts: 0,
    accepted: 0,
    rejected: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const fetchedStats = await getDashboardStats();
        setStats(fetchedStats);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      }
    };

    fetchStats();

    const unlisten = listen('database-updated', () => {
      console.log('Database updated event received, refetching stats...');
      fetchStats();
    });

    return () => {
      unlisten.then(f => f());
    };
  }, []);

  return (
    <Box sx={{ mb: 3 }}>
      <Box
        display="grid"
        gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr 1fr' }}
        gap={3}
      >
        <StatCard title="Total Prompts Detected" value={stats.total_prompts} color="primary.main" />
        <StatCard title="Accepted" value={stats.accepted} color="success.main" />
        <StatCard title="Rejected" value={stats.rejected} color="warning.main" />
      </Box>
    </Box>
  );
};

export default StatsWidget;
