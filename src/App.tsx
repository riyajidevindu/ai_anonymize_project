// src/App.tsx
import React, { useEffect, useState } from "react";
import { ThemeProvider } from '@mui/material/styles';
import { AppProvider } from '@toolpad/core/AppProvider';
import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import appTheme from './theme';
import { NAVIGATION } from './navigation';
import AppPageContent from './components/AppPageContent';
import LoginForm from './components/Auth/LoginWidget';
import RegisterForm from './components/Auth/RegisterWidget';
import ErrorBoundary from './components/ErrorBoundary';
import { invoke } from "@tauri-apps/api/core";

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

//Check for the exixiting session on app load
useEffect(() => {
    const checkExistingSession = async () => {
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
      setLoading(false);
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
      <ThemeProvider theme={appTheme}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <div>
            <h2>🛡️ PII Data Monitor</h2>
            <p>Loading...</p>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={appTheme}>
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
