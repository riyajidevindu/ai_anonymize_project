import React from 'react';

export interface User {
  id: number;
  username: string;
  email: string;
  password?: string;
}

// Define the props interface
interface AccountSettingsWidgetProps {
  user: {
    id: number;
    username: string;
    email: string;
    password?: string;
  } | null;
  onLogout: () => void;
}

const AccountSettingsWidget: React.FC<AccountSettingsWidgetProps> = ({ user, onLogout }) => {
  if (!user) {
    return <div>No user data available</div>;
  }

  return (
    <div>
      <h2>Account Settings</h2>
      <p>Username: {user.username}</p>
      <p>Email: {user.email}</p>
      
      <button onClick={onLogout}>
        Logout
      </button>
      
      {/* Add your account settings form/content here */}
    </div>
  );
};

export default AccountSettingsWidget;
