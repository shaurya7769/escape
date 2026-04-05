import React from 'react';
import { useParams } from 'react-router-dom';

const BatchDetailPage = () => {
  const { batchId } = useParams();

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Batch Detail: {batchId || 'Loading...'}</h1>
        <p>Manage student attendance and session logs for this specific batch.</p>
      </div>
      
      <div className="grid">
        <div className="card">
          <h3>Attendance</h3>
          <div className="stat">85%</div>
          <p>Overall attendance rate for this batch.</p>
        </div>
        <div className="card">
          <h3>Latest Session</h3>
          <div className="stat">2 Days Ago</div>
          <p>Kickflip Basics and Flatground Control.</p>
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
};

export default BatchDetailPage;
// Design Innovation: Using gold accent to maintain brand consistency.

