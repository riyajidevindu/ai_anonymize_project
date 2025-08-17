import React, { useEffect, useState } from 'react';
import { Typography, Box, useTheme, Paper } from '@mui/material';
import { ResponsiveTreeMap, ComputedNode } from '@nivo/treemap';
import { getPiiAnalyticsData, PiiAnalyticsData } from '../../services/dashboardService';
import { listen } from '@tauri-apps/api/event';

interface TreemapData {
  name: string;
  children: PiiAnalyticsData[];
}

const CustomTooltip = ({ node }: { node: ComputedNode<Omit<PiiAnalyticsData, 'value'>> }) => (
  <Paper elevation={3} sx={{ p: 2, boxShadow: '0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23)' }}>
    <Typography variant="h6">{node.id}</Typography>
    <Typography variant="body1">{`Count : ${node.value}`}</Typography>
  </Paper>
);

const DashBoardPIIAnalyticsWidget: React.FC = () => {
  const theme = useTheme();
  const [data, setData] = useState<TreemapData>({ name: 'PII Types', children: [] });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const analyticsData = await getPiiAnalyticsData();
        setData({ name: 'PII Types', children: analyticsData });
      } catch (error) {
        console.error('Failed to fetch PII analytics data:', error);
      }
    };

    fetchData();

    const unlisten = listen('database-updated', () => {
      console.log('Database updated event received, refetching PII analytics...');
      fetchData();
    });

    return () => {
      unlisten.then(f => f());
    };
  }, []);

  const total = data.children.reduce((acc, child) => acc + child.value, 0);

  return (
    <React.Fragment>
      <Typography component="h2" variant="h6" color="primary" gutterBottom>
        PII Analytics
      </Typography>
      <Box sx={{ flexGrow: 1, height: '100%' }}>
        <ResponsiveTreeMap
          data={data}
          identity="name"
          value="value"
          valueFormat=".0s"
          margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
          label={node => `${((node.value / total) * 100).toFixed(1)}%`}
          labelSkipSize={12}
          labelTextColor={{ from: 'color', modifiers: [['darker', 3]] }}
          parentLabelPosition="left"
          parentLabelTextColor={{
            from: 'color',
            modifiers: [['darker', 2]],
          }}
          borderColor={{
            from: 'color',
            modifiers: [['darker', 0.1]],
          }}
          tooltip={CustomTooltip}
        />
      </Box>
    </React.Fragment>
  );
};

export default DashBoardPIIAnalyticsWidget;
