import React, { useState, useEffect } from 'react';
import { updateUserProfile, User } from '../../services/accountsettingservice';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

// Define the props interface
interface AccountSettingsWidgetProps {
  user: User | null;
  onLogout: () => void;
}

const AccountSettingsWidget: React.FC<AccountSettingsWidgetProps> = ({ user, onLogout }) => {
  const [open, setOpen] = useState(false);
  const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setEmail(user.email);
    }
  }, [user]);

  const handleSaveChanges = () => {
    if (password !== confirmPassword) {
      alert("Passwords don't match!");
      return;
    }
    setSaveConfirmOpen(true);
  };

  const handleSaveConfirm = async () => {
    setSaveConfirmOpen(false);
    if (user) {
      const updatedData: Partial<User> = {
        username,
        email,
      };
      if (password) {
        updatedData.password = password;
      }
      try {
        await updateUserProfile(user.id, updatedData);
        alert('Profile updated successfully!');
      } catch (error) {
        alert('Failed to update profile.');
      }
    }
  };

  const handleSaveCancel = () => {
    setSaveConfirmOpen(false);
  };

  const handleLogoutClick = () => {
    setOpen(true);
  };

  const handleLogoutConfirm = () => {
    onLogout();
    setOpen(false);
  };

  const handleLogoutCancel = () => {
    setOpen(false);
  };

  if (!user) {
    return <div>No user data available</div>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Account Settings
      </Typography>
      <Grid container spacing={4}>
        {/* Profile Section */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
              <Avatar sx={{ width: 80, height: 80, mb: 2 }}>
                {user.username.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="h6">{user.username}</Typography>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Edit Profile Section */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Edit Profile
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="New Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Confirm New Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </Grid>
              </Grid>
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="contained" color="primary" onClick={handleSaveChanges}>
                  Save Changes
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <Button variant="outlined" color="error" onClick={handleLogoutClick}>
          Logout
        </Button>
      </Box>
      <Dialog
        open={open}
        onClose={handleLogoutCancel}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Logout"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Do you want to Logout ?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleLogoutCancel}>Cancel</Button>
          <Button onClick={handleLogoutConfirm} autoFocus>
            Ok
          </Button>
        </DialogActions>
      </Dialog>

      {/* Save Confirmation Dialog */}
      <Dialog
        open={saveConfirmOpen}
        onClose={handleSaveCancel}
        aria-labelledby="save-confirm-dialog-title"
        aria-describedby="save-confirm-dialog-description"
      >
        <DialogTitle id="save-confirm-dialog-title">{"Confirm Save"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="save-confirm-dialog-description">
            Are you sure you want to save these changes?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleSaveCancel}>Cancel</Button>
          <Button onClick={handleSaveConfirm} autoFocus>
            Ok
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AccountSettingsWidget;
