import React from 'react';

const AdminDashboard = () => (
  <div className="dashboard">
    <div className="page-header">
      <h1>Admin Control Panel</h1>
      <p>Configure academy settings, venues, and manage roles.</p>
    </div>
    
    <div className="grid">
      <div className="card">
        <h3>System Status</h3>
        <div className="stat" style={{ color: 'var(--color-success)' }}>ONLINE</div>
        <p>All services responding within 50ms.</p>
      </div>
      <div className="card">
        <h3>Venues</h3>
        <div className="stat">12</div>
        <p>Across 3 cities, with 95% occupancy.</p>
      </div>
    </div>

    <style>{`
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 20px;
        margin-top: 24px;
      }
      .card {
        background: var(--color-surface);
        padding: 24px;
        border-radius: var(--radius-lg);
        border: 1px solid var(--color-border);
      }
      .stat {
        font-size: 2.5rem;
        font-weight: 800;
        color: var(--color-accent);
        margin: 12px 0;
      }
    `}</style>
  </div>
);

export default AdminDashboard;
