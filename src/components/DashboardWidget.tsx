import React from 'react';

export default function DashboardWidget() {
  // Sample statistics—replace with API/user data
  return (
    <div className="dashboard">
      <h1>GenAI Usage in Organization</h1>
      <div className="stats-cards">
        <div className="card violet">Violations Prevented: <b>465</b></div>
        <div className="card">Shadow AI Applications: <b>107</b></div>
        <div className="card">Users Detected: <b>5</b></div>
      </div>
      {/* Analytics charts and violation breakdown go here */}
    </div>
  );
};


