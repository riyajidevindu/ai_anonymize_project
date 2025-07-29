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

interface RegisterFormProps {
  onRegisterSuccess: () => void;
  onSwitchToLogin: () => void;
}

export default function RegisterForm({
  onRegisterSuccess,
  onSwitchToLogin,
}: RegisterFormProps) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      await invoke("register", { username, email, password });
      setSuccess("Registration successful! You can now login.");
      setTimeout(() => {
        onRegisterSuccess();
      }, 2000);
    } catch (error) {
      setError(typeof error === "string" ? error : "Registration failed");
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
            textAlign: "center", // Centers child elements (like the subtitle)
            mb: 3,
            display: "flex", // Enables flexbox for direct children
            flexDirection: "column", // Stacks items vertically
            alignItems: "center", // Horizontally centers all children
          }}
        >
          {/* Logo + Title (now properly centered) */}
          <Typography
            variant="h4"
            component="h1"
            sx={{
              display: "flex",
              alignItems: "center", // Keeps logo/text vertically aligned
              justifyContent: "center", // Centers the flex container itself
              mb: 1, // Spacing below the title
            }}
          >
            <img
              src={logo}
              alt="PII Monitor Logo"
              style={{
                height: "80px",
                marginRight: "10px",
              }}
            />{" "}
            PII Monitor
          </Typography>
          <Typography variant="h6" color="textSecondary">
            Create your account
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
            label="Email"
            type="email"
            variant="outlined"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            sx={{ mb: 2 }}
            disabled={loading}
          />

          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            variant="outlined"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
            {loading ? <CircularProgress size={24} /> : "Register"}
          </Button>

          <Button
            fullWidth
            variant="text"
            onClick={onSwitchToLogin}
            disabled={loading}
          >
            Already have an account? Login
          </Button>
        </form>
      </Paper>
    </Box>
  );
}
