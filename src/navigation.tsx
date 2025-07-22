// src/navigation.tsx

// import React from 'react';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ListAltIcon from '@mui/icons-material/ListAlt';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import InsightsIcon from '@mui/icons-material/Insights';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import PercentIcon from '@mui/icons-material/Percent';
import DescriptionIcon from '@mui/icons-material/Description';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BugReportIcon from '@mui/icons-material/BugReport';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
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
    segment: 'detection-logs',
    title: 'Detection Logs',
    icon: <ListAltIcon />,
  },
  {
    segment: 'avoidance-strategies',
    title: 'Avoidance Strategies',
    icon: <ShieldOutlinedIcon />,
  },
  { kind: 'divider' },
  { kind: 'header', title: 'Analytics' },
  {
    segment: 'pii-analytics',
    title: 'PII Analytics',
    icon: <InsightsIcon />,
  },
  {
    segment: 'application-comparison',
    title: 'Application Comparison',
    icon: <CompareArrowsIcon />,
  },
  {
    segment: 'percentages',
    title: 'Percentages & Metrics',
    icon: <PercentIcon />,
  },
  {
    segment: 'reports',
    title: 'Reports',
    icon: <DescriptionIcon  />,
    children: [
       {
        segment: 'reports/pii-data',
        title: 'By PII Data',
        icon: <WarningAmberIcon />,
      },
      {
        segment: 'reports/app-wise',
        title: 'By Application',
        icon: <BugReportIcon />,
      },
      {
        segment: 'reports/logs',
        title: 'Logs Report',
        icon: <ListAltIcon />,
      },
    ],
  },
  { kind: 'divider' },
  {
    segment: 'settings',
    title: 'Settings',
    icon: <SettingsIcon />,
    children: [
      {
        segment: 'settings/profile',
        title: 'Profile Settings',
        icon: <PersonOutlineIcon  />, // Optional: could be a different icon
      },
      {
        segment: 'settings/account',
        title: 'Account Settings',
        icon: <AccountCircleIcon />,
      },
    ],
  },
];