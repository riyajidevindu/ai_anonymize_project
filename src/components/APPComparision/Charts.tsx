import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Paper, Typography } from '@mui/material';

interface ChartData {
  name: string;
  count: number;
}

interface ChartsProps {
  data: ChartData[];
}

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

const CustomAxisTick = (props: any) => {
  const { x, y, payload } = props;
  const value = payload.value;
  const truncatedValue = value.length > 15 ? `${value.substring(0, 15)}...` : value;

  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={16} textAnchor="end" fill="#666" transform="rotate(-45)" fontSize={12}>
        <title>{value}</title>
        {truncatedValue}
      </text>
    </g>
  );
};

const Charts: React.FC<ChartsProps> = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 70 }}>
      <defs>
        <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
          <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" interval={0} tick={<CustomAxisTick />} />
      <YAxis />
      <Tooltip content={<CustomTooltip />} />
      <Bar dataKey="count" fill="url(#colorUv)" />
    </BarChart>
  </ResponsiveContainer>
);

export default Charts;
