import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { createTheme } from '@mui/material/styles';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PeopleIcon from '@mui/icons-material/People';
import BarChartIcon from '@mui/icons-material/BarChart';
import ReportIcon from '@mui/icons-material/Report';
import SettingsIcon from '@mui/icons-material/Settings';
import { AppProvider, type Navigation } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';

const NAVIGATION: Navigation = [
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
  },
  { kind: 'divider' },
  {
    segment: 'settings',
    title: 'Settings',
    icon: <SettingsIcon />,
  },
];
