import React, { useState } from "react";
import { Box, Button, TextField, Typography, Paper, Link, Alert } from "@mui/material";
import { invoke } from "@tauri-apps/api/core";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
  onRegisterSuccess: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitchToLogin, onRegisterSuccess }) => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    try {
      const result = await invoke("register", { username, email, password });
      setSuccess(result as string);
      setTimeout(() => {
        onRegisterSuccess();
      }, 1000);
    } catch (err) {
      setError(err as string);
    }
  };

  return (
    <Paper elevation={3} sx={{ padding: 4, maxWidth: 350, mx: "auto", mt: 8 }}>
      <Typography variant="h5" gutterBottom>
        Register
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">{success}</Alert>}
      <form onSubmit={handleSubmit}>
        <TextField
          label="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          fullWidth
          margin="normal"
          required
        />
        <TextField
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          fullWidth
          margin="normal"
          required
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          fullWidth
          margin="normal"
          required
        />
        <TextField
          label="Confirm Password"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          fullWidth
          margin="normal"
          required
        />
        <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
          Register
        </Button>
      </form>
      
      <Box sx={{ mt: 2, textAlign: "center" }}>
        <Typography variant="body2">
          Already registered?{" "}
          <Link component="button" onClick={onSwitchToLogin}>
            Login
          </Link>
        </Typography>
      </Box>
    </Paper>
  );
};

export default RegisterForm;
