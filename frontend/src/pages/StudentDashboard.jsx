import React from 'react';

const StudentDashboard = () => (
  <div className="dashboard">
    <div className="page-header">
      <h1>Student Dashboard</h1>
      <p>Track your skate progress and upcoming sessions.</p>
    </div>
    
    <div className="grid">
      <div className="card">
        <h3>Trick Mastery</h3>
        <div className="stat">12 / 30</div>
        <p>You're halfway through the Advanced Kickflip series!</p>
      </div>
      <div className="card">
        <h3>Next Session</h3>
        <div className="stat">Tomorrow</div>
        <p>4:00 PM at Burnside Skatepark</p>
      </div>
    </div>

    <style>{`
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 20px;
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

export default StudentDashboard;
// Design Innovation: Using large typography for stats to enhance visual impact.

