import React, { useEffect, useState } from 'react';
import { Typography, Box, Paper, useMediaQuery, useTheme } from '@mui/material';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { getAppComparisonData, AppComparisonData } from '../../services/dashboardService';
import { listen } from '@tauri-apps/api/event';

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <Paper elevation={3} sx={{ p: 2, boxShadow: '0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23)' }}>
        <Typography variant="h6">{payload[0].name}</Typography>
        <Typography variant="body1">{`Value : ${payload[0].value}`}</Typography>
      </Paper>
    );
  }

  return null;
};

// Function to generate a color from a string with better distribution
const stringToColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Finalize the hash to better distribute colors (avalanche effect)
  hash = (hash ^ (hash >> 16)) * 0x85ebca6b;
  hash = (hash ^ (hash >> 13)) * 0xc2b2ae35;
  hash = hash ^ (hash >> 16);

  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 70%, 50%)`;
};

const AppComparisionWidget: React.FC = () => {
  const [data, setData] = useState<AppComparisonData[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const appData = await getAppComparisonData();
        setData(appData);
      } catch (error) {
        console.error('Failed to fetch app comparison data:', error);
      }
    };

    fetchData();

    const unlisten = listen('database-updated', () => {
      console.log('Database updated event received, refetching app comparison data...');
      fetchData();
    });

    return () => {
      unlisten.then(f => f());
    };
  }, []);

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius="100%"
            innerRadius="70%"
            fill="#8884d8"
            dataKey="value"
            isAnimationActive={true}
          >
            {data.map((entry) => (
              <Cell key={`cell-${entry.name}`} fill={stringToColor(entry.name)} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} wrapperStyle={{ zIndex: 1000 }} />
        </PieChart>
      </ResponsiveContainer>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          pointerEvents: 'none', // Make the title click-through
        }}
      >
        <Typography variant="h6" component="h2" color="primary">
          App
        </Typography>
        <Typography variant="h6" component="h2" color="primary">
          Comparison
        </Typography>
      </Box>
    </Box>
  );
};

export default AppComparisionWidget;
