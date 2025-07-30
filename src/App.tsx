// src/App.tsx
import React, { useEffect, useState } from "react";
import { ThemeProvider } from '@mui/material/styles';
import { AppProvider } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import { lightTheme, darkTheme } from './theme';
import { CssBaseline, useMediaQuery } from '@mui/material';
import { NAVIGATION } from './navigation';
import AppPageContent from './components/AppPageContent';
import LoginForm from './components/Auth/LoginWidget';
import RegisterForm from './components/Auth/RegisterWidget';
import ErrorBoundary from './components/ErrorBoundary';
import { invoke } from "@tauri-apps/api/core";
import './LoadingScreen.css';

interface User {
  id: number;
  username: string;
  email: string;
}

export default function SafeTriggerApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const theme = React.useMemo(
    () => (prefersDarkMode ? darkTheme : lightTheme),
    [prefersDarkMode],
  );

//Check for the exixiting session on app load
useEffect(() => {
    const checkExistingSession = async () => {
      const startTime = Date.now();
      // Check if a session token exists in localStorage
    const storedToken = localStorage.getItem('sessionToken');
    if (storedToken) {
      try{
          const userData = await invoke<User>('validate_session', { 
            token: storedToken 
          });
        setUser(userData);
        setSessionToken(storedToken);
        setIsAuthenticated(true);
         console.log('Session restored for user:', userData.username);
      } catch (error) {
        console.error("Failed to fetch user data:", error);
        localStorage.removeItem('sessionToken');
        setIsAuthenticated(false);
            }
      }
      const elapsedTime = Date.now() - startTime;
      const remainingTime = 1500 - elapsedTime;

      const hideLoadingScreen = () => {
        setFadeOut(true);
        setTimeout(() => setLoading(false), 500); // Wait for fade-out animation to complete
      };

      if (remainingTime > 0) {
        setTimeout(hideLoadingScreen, remainingTime);
      } else {
        hideLoadingScreen();
      }
    };

    checkExistingSession();
  }, []);

const handleLoginSuccess = async (username: string, password: string) => {
    try {
      const token = await invoke<string>('login', { username, password });
      
      // Validate the session and get user data
      const userData = await invoke<User>('validate_session', { 
        token: token 
      });
      
      setUser(userData);
      setSessionToken(token);
      setIsAuthenticated(true);
      localStorage.setItem('sessionToken', token);
      window.history.pushState({}, '', '/');
      
      console.log('Login successful for user:', userData.username);
    } catch (error) {
      console.error('Login failed:', error);
      throw error; // Re-throw so the login form can handle it
    }
  };

  const handleRegisterSuccess = async () => {
    setShowRegister(false);
    // After successful registration, switch to login
  };

  const handleLogout = async () => {
    try {
      if (sessionToken) {
        await invoke('logout', { token: sessionToken });
      }
      setSessionToken(null);
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('sessionToken');
      console.log('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

   // Show loading spinner while checking session
  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div className={`loading-screen ${fadeOut ? 'fade-out' : ''}`}>
          <div className="loading-content">
            <img src="/images/logo.png" alt="Safe Trigger Logo" className="loading-logo" style={{ height: 160 }} />
            <h2 style={{ fontSize: '2.5rem' }}>🛡️ Safe Trigger</h2>
            <p style={{ fontSize: '1.5rem' }}>Loading...</p>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <>
        {!isAuthenticated ? (
          showRegister ? (
            <RegisterForm
              onRegisterSuccess={handleRegisterSuccess}
              onSwitchToLogin={() => setShowRegister(false)}
            />
          ) : (
            <LoginForm
              onLoginSuccess={handleLoginSuccess}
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
              <ErrorBoundary>
                <AppPageContent user={user} onLogout={handleLogout} />
              </ErrorBoundary>
            </DashboardLayout>
          </AppProvider>
        )}
      </>
    </ThemeProvider>
  );
}
