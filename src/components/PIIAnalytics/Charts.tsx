import React from 'react';
import { Box } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ChartData {
  name: string;
  count: number;
}

interface ChartsProps {
  data: ChartData[];
}

const Charts: React.FC<ChartsProps> = ({ data }) => (
  <ResponsiveContainer width={data.length > 10 ? data.length * 50 : '100%'} height="100%">
    <BarChart data={data} margin={{ top: 5, right: 20, left: 20, bottom: 70 }}>
      <defs>
        <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
          <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="count" fill="url(#colorUv)" />
    </BarChart>
  </ResponsiveContainer>
);

export default Charts;
