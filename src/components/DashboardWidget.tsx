import React from 'react';

interface DashboardWidgetProps {
  user: {
    id: number;
    username: string;
    email: string;
    password: string;
  } | null;
}

const DashboardWidget: React.FC<DashboardWidgetProps> = ({ user }) => {
  return (
    <div>
      <h1>Dashboard</h1>
      {user && (
        <p>Welcome back, {user.username}!</p>
      )}
      {/* Add your dashboard content here */}
    </div>
  );
};

export default DashboardWidget;