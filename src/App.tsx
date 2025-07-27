// src/App.tsx
import React, { useState } from "react";
import { ThemeProvider } from '@mui/material/styles';
import { AppProvider } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import appTheme from './theme';
import { NAVIGATION } from './navigation';
import AppPageContent from './components/AppPageContent'; 
import LoginForm from './components/Auth/LoginWidget';
import RegisterForm from './components/Auth/RegisterWidget';

export default function SafeTriggerApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showRegister, setShowRegister] = useState(true);

  return (
    <ThemeProvider theme={appTheme}>
      <>
        {!isAuthenticated ? (
          showRegister ? (
            <RegisterForm
              onRegisterSuccess={() => setShowRegister(false)}
              onSwitchToLogin={() => setShowRegister(false)}
            />
          ) : (
            <LoginForm
              onLoginSuccess={() => setIsAuthenticated(true)}
              onSwitchToRegister={() => setShowRegister(true)}
            />
          )
        ) : (
          <AppProvider
            navigation={NAVIGATION}
            branding={{
              title: 'SafeTrigger',
              logo: <img src="/images/logo.png" alt="SafeTrigger" style={{ height: 32 }} />,
            }}
          >
            <DashboardLayout>
              <AppPageContent />
            </DashboardLayout>
          </AppProvider>
        )}
      </>
    </ThemeProvider>
  );
}
