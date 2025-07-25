// src/components/Auth/LoginForm.tsx
import React, { useState } from "react";
import { Box, Button, TextField, Typography, Paper, Link } from "@mui/material";

interface LoginFormProps {
  onLogin: (data: { username: string; password: string; }) => void;
  onSwitchToRegister: () => void; // Add this prop
}

const LoginForm: React.FC<LoginFormProps> = ({ onLogin, onSwitchToRegister }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({ username, password });
  };

  return (
    <Paper elevation={3} sx={{ padding: 4, maxWidth: 350, mx: "auto", mt: 8 }}>
      <Typography variant="h5" gutterBottom>Login</Typography>
      <form onSubmit={handleSubmit}>
        <TextField
          label="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          fullWidth
          margin="normal"
          required
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          fullWidth
          margin="normal"
          required
        />
        <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
          Login
        </Button>
      </form>
      
      <Box sx={{ mt: 2, textAlign: "center" }}>
        <Typography variant="body2">
          Don't have an account?{" "}
          <Link component="button" onClick={onSwitchToRegister}>
            Register
          </Link>
        </Typography>
      </Box>
    </Paper>
  );
};

export default LoginForm;