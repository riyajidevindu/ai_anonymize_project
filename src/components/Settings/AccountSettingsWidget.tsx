import React from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

export interface User {
  id: number;
  username: string;
  email: string;
  password?: string;
}

// Define the props interface
interface AccountSettingsWidgetProps {
  user: User | null;
  onLogout: () => void;
}

const AccountSettingsWidget: React.FC<AccountSettingsWidgetProps> = ({ user, onLogout }) => {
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
        <Grid xs={12} md={4}>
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
        <Grid xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Edit Profile
              </Typography>
              <Grid container spacing={2}>
                <Grid xs={12} sm={6}>
                  <TextField fullWidth label="Username" defaultValue={user.username} />
                </Grid>
                <Grid xs={12} sm={6}>
                  <TextField fullWidth label="Email" defaultValue={user.email} type="email" />
                </Grid>
                <Grid xs={12}>
                  <TextField fullWidth label="New Password" type="password" />
                </Grid>
                <Grid xs={12}>
                  <TextField fullWidth label="Confirm New Password" type="password" />
                </Grid>
              </Grid>
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="contained" color="primary">
                  Save Changes
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <Button variant="outlined" color="error" onClick={onLogout}>
          Logout
        </Button>
      </Box>
    </Box>
  );
};

export default AccountSettingsWidget;
