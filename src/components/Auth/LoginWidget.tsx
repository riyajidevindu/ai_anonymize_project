// src/components/Auth/LoginForm.tsx
import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Link,
  Alert,
  CircularProgress,
} from "@mui/material";
import { invoke } from "@tauri-apps/api/core";
import logo from "../../../public/images/logo.png";

interface LoginFormProps {
  onLoginSuccess: (username: string, password: string) => Promise<void>;
  onSwitchToRegister: () => void;
}

export default function LoginForm({
  onLoginSuccess,
  onSwitchToRegister,
}: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setSuccess("");

    try {
      await onLoginSuccess(username, password);
      setSuccess("Registration successful! You can now login.");
      setTimeout(() => {
        onLoginSuccess(username, password);
      }, 2000);
    } catch (error) {
      setError(typeof error === "string" ? error : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: 2,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          padding: 4,
          maxWidth: 400,
          width: "100%",
          borderRadius: 2,
          background: "rgba(255, 255, 255, 0.95)",
        }}
      >
        <Box
          sx={{
            textAlign: "center",
            mb: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Logo only - top row */}
          <img
            src={logo}
            alt="PII Monitor Logo"
            style={{
              height: "120px",
              marginBottom: "0px", // Reduced from 16px to 8px
            }}
          />

          {/* "Safe Trigger" text - middle row */}
          <Typography
            variant="h4"
            component="h1"
            sx={{
              mb: 1, // Space between title and subtitle remains the same
              fontWeight: 600,
            }}
          >
            Safe Trigger
          </Typography>

          {/* "Login to your account" - bottom row */}
          <Typography variant="h6" color="textSecondary">
            Login to your account
          </Typography>
        </Box>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Username"
            variant="outlined"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            sx={{ mb: 2 }}
            disabled={loading}
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            sx={{ mb: 3 }}
            disabled={loading}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mb: 2 }}
          >
            {loading ? <CircularProgress size={24} /> : "Login"}
          </Button>

          <Button
            fullWidth
            variant="text"
            onClick={onSwitchToRegister}
            disabled={loading}
          >
            Need an account? Register
          </Button>
        </form>
      </Paper>
    </Box>
  );
}
