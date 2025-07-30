import React from 'react';
import { Typography, Box, useTheme, Paper } from '@mui/material';
import { ResponsiveTreeMap, ComputedNode } from '@nivo/treemap';

const data = {
  name: 'PII Types',
  children: [
    { name: 'Email', value: 10 },
    { name: 'Phone', value: 3 },
    { name: 'Address', value: 2 },
    { name: 'Credit Card', value: 2 },
    { name: 'SSN', value: 1 },
    { name: 'Passport', value: 2 },
    { name: 'Driver\'s License', value: 3 },
    { name: 'IP Address', value: 1 },
    { name: 'MAC Address', value: 1 },
    { name: 'Bank Account', value: 1 },
  ],
};

type Data = typeof data;

const CustomTooltip = ({ node }: { node: ComputedNode<Data> }) => (
  <Paper elevation={3} sx={{ p: 2, boxShadow: '0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23)' }}>
    <Typography variant="h6">{node.id}</Typography>
    <Typography variant="body1">{`Count : ${node.value}`}</Typography>
  </Paper>
);

const DashBoardPIIAnalyticsWidget: React.FC = () => {
  const theme = useTheme();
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
