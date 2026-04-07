import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import StatCard from '../components/shared/StatCard';
import { Users, Layout, Zap, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const fetchCoachStats = async () => {
  const { data } = await api.get('/stats/summary');
  return data.data;
};

const fetchCoachBatches = async () => {
  const { data } = await api.get('/batches');
  return data.data;
};

const CoachDashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['coachStats'],
    queryFn: fetchCoachStats,
  });

  const { data: batches, isLoading: batchesLoading } = useQuery({
    queryKey: ['coachBatches'],
    queryFn: fetchCoachBatches,
  });

  return (
    <div className="dashboard animate-fade-in">
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Coach Dashboard</h1>
          <p style={{ color: 'var(--color-text-muted)', marginTop: '4px' }}>
            Empowering the next generation of skaters.
          </p>
        </div>
        <button className="btn btn--primary">
          <Zap size={18} /> New Session
        </button>
      </header>
      
      <div className="stat-grid">
        <StatCard 
          label="Active Batches" 
          value={statsLoading ? '...' : stats?.activeBatches || 0} 
          subtext="Your current teaching load"
          delay="0.1s"
        />
        <StatCard 
          label="Total Students" 
          value={statsLoading ? '...' : stats?.totalStudents || 0} 
          subtext="Verified across all programs"
          delay="0.2s"
        />
      </div>

      <section style={{ marginTop: '48px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Layout size={20} color="var(--color-accent)" /> 
          Assigned Batches
        </h2>
        
        <div className="batch-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {batchesLoading ? (
            <div className="glass-card">Loading batches...</div>
          ) : batches?.length > 0 ? (
            batches.map((batch, index) => (
              <Link 
                key={batch.id} 
                to={`/coach/batches/${batch.id}`} 
                className="glass-card batch-item animate-fade-in"
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  textDecoration: 'none',
                  color: 'inherit',
                  animationDelay: `${0.3 + index * 0.1}s`
                }}
              >
                <div>
                  <h3 style={{ fontWeight: 800, color: 'var(--color-text-primary)' }}>{batch.name}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{batch.venue} • {batch.schedule}</p>
                </div>
                <ExternalLink size={20} color="var(--color-text-muted)" />
              </Link>
            ))
          ) : (
            <div className="glass-card" style={{ textAlign: 'center', opacity: 0.6 }}>
              No batches assigned yet. Check with admin.
            </div>
          )}
        </div>
      </section>

      <style>{`
        .batch-item:hover {
          background: var(--color-surface-hover);
          transform: translateX(4px);
          transition: all 0.2s ease;
        }
        .batch-item:hover h3 {
          color: var(--color-accent) !important;
        }
      `}</style>
    </div>
  );
};

export default CoachDashboard;
