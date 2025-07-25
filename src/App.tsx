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

  const handleRegister = (userInfo: { username: string; email: string; password: string; }) => {
    // TODO: register user
    console.log('Registration info:', userInfo);
    setIsAuthenticated(true);
  };

  const handleLogin = (credentials: { username: string; password: string; }) => {
    // TODO: fetch/validate login
    console.log('Login credentials:', credentials);
    setIsAuthenticated(true);
  };

  return (
    <ThemeProvider theme={appTheme}>
 {!isAuthenticated ? (
        showRegister ? (
          <RegisterForm
            onRegister={(info) => {
              handleRegister(info);
              setShowRegister(false);
            }}
            onSwitchToLogin={() => setShowRegister(false)}
          />
        ) : (
          <LoginForm
            onLogin={handleLogin}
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
    </ThemeProvider>
  );
}
