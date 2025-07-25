import React, { useState } from "react";
import { Box, Button, TextField, Typography, Paper, Link } from "@mui/material";

interface RegisterFormProps {
  onRegister: (data: { username: string; email: string; password: string }) => void;
  onSwitchToLogin: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onRegister, onSwitchToLogin }) => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === confirm) {
      onRegister({ username, email, password });
    } else {
      alert("Passwords do not match");
    }
  };

  return (
    <Paper elevation={3} sx={{ padding: 4, maxWidth: 350, mx: "auto", mt: 8 }}>
      <Typography variant="h5" gutterBottom>
        Register
      </Typography>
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
          label="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          type="email"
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
        <TextField
          label="Confirm Password"
          type="password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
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
