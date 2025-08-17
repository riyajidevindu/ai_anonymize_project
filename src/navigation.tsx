// src/navigation.tsx

// import React from 'react';
import * as Icons from '@mui/icons-material';
import { Navigation } from '@toolpad/core/AppProvider';


export const NAVIGATION: Navigation = [
  {
    segment: 'dashboard',
    title: 'Dashboard',
    icon: <Icons.Dashboard />,
  },
  { kind: 'divider' },
  { kind: 'header', title: 'Main' },
  {
    segment: 'detection-logs',
    title: 'Detection Logs',
    icon: <Icons.ListAlt />,
  },
  {
    segment: 'PII-Checker',
    title: 'PII Checker',
    icon: <Icons.ListAlt />,
  },
  {
    segment: 'avoidance-strategies',
    title: 'Avoidance Strategies',
    icon: <Icons.ShieldOutlined />,
  },
  { kind: 'divider' },
  { kind: 'header', title: 'Analytics' },
  {
    segment: 'pii-analytics',
    title: 'PII Analytics',
    icon: <Icons.Insights />,
  },
  {
    segment: 'application-comparison',
    title: 'Application Comparison',
    icon: <Icons.CompareArrows />,
  },
   { kind: 'divider' },
  { kind: 'header', title: 'Reports' },
  {
    segment: 'reports',
    title: 'Reports',
    icon: <Icons.Description />,
    children: [
       {
        segment: 'pii-data',
        title: 'By PII Data',
        icon: <Icons.WarningAmber />,
      },
      {
        segment: 'app-wise',
        title: 'By Application',
        icon: <Icons.BugReport />,
      },
      {
        segment: 'logs',
        title: 'Logs Report',
        icon: <Icons.ListAlt />,
      },
    ],
  },
  { kind: 'divider' },
  {
    segment: 'settings',
    title: 'Settings',
    icon: <Icons.Settings />,
    children: [
      {
        segment: 'app',
        title: 'App Settings',
        icon: <Icons.Tune />, // Optional: could be a different icon
      },
      {
        segment: 'account',
        title: 'Account Settings',
        icon: <Icons.AccountCircle />,
      },
    ],
  },
];
