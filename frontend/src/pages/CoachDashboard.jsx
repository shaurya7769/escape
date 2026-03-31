import React from 'react';

const CoachDashboard = () => (
  <div className="dashboard">
    <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <h1>Coach Dashboard</h1>
        <p>Manage your batches and log student sessions.</p>
      </div>
      <button className="btn btn--primary">+ New Session</button>
    </div>
    
    <div className="grid">
      <div className="card">
        <h3>Active Batches</h3>
        <div className="stat">4</div>
        <p>Morning Shredders, Weekend Warriors...</p>
      </div>
      <div className="card">
        <h3>Total Students</h3>
        <div className="stat">42</div>
        <p>Across all levels and venues.</p>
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

export default CoachDashboard;
