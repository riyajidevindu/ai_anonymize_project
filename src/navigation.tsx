// src/navigation.tsx

import React from 'react';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PeopleIcon from '@mui/icons-material/People';
import BarChartIcon from '@mui/icons-material/BarChart';
import ReportIcon from '@mui/icons-material/Report';
import SettingsIcon from '@mui/icons-material/Settings';
import { Navigation } from '@toolpad/core/AppProvider';

export const NAVIGATION: Navigation = [
  { kind: 'header', title: 'Main' },
  {
    segment: 'dashboard',
    title: 'Dashboard',
    icon: <DashboardIcon />,
  },
  {
    segment: 'upload',
    title: 'Image Upload',
    icon: <CloudUploadIcon />,
  },
  {
    segment: 'users',
    title: 'User Management',
    icon: <PeopleIcon />,
  },
  { kind: 'divider' },
  { kind: 'header', title: 'Analytics' },
  {
    segment: 'analytics',
    title: 'PII Analytics',
    icon: <BarChartIcon />,
  },
  {
    segment: 'reports',
    title: 'Reports',
    icon: <ReportIcon />,
    children: [
      {
        segment: 'violations',
        title: 'Violations',
        icon: <ReportIcon />,
      },
    ],
  },
  { kind: 'divider' },
  {
    segment: 'settings',
    title: 'Settings',
    icon: <SettingsIcon />,
  },
];