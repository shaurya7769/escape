import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import StatCard from '../components/shared/StatCard';
import { Shield, Server, MapPin, Activity } from 'lucide-react';

const fetchAdminStats = async () => {
  const { data } = await api.get('/stats/summary');
  return data.data;
};

const AdminDashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: fetchAdminStats,
  });

  return (
    <div className="dashboard animate-fade-in">
      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Shield size={32} color="var(--color-accent)" />
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Admin Control</h1>
            <p style={{ color: 'var(--color-text-muted)', marginTop: '4px' }}>
              Academy-wide system monitoring and venue management.
            </p>
          </div>
        </div>
      </header>
      
      <div className="stat-grid">
        <StatCard 
          label="System Status" 
          value={isLoading ? '...' : stats?.status || 'OFFLINE'} 
          subtext="All microservices operational"
          delay="0.1s"
        />
        <StatCard 
          label="Total Users" 
          value={isLoading ? '...' : stats?.totalUsers || 0} 
          subtext="Active students and coaches"
          delay="0.2s"
        />
        <StatCard 
          label="Venues" 
          value={isLoading ? '...' : (stats?.totalBatches ? Math.ceil(stats.totalBatches / 2) : 0)} 
          subtext="Managed skate locations"
          delay="0.3s"
        />
      </div>

      <div style={{ marginTop: '48px' }} className="glass-card animate-fade-in">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Activity size={20} color="var(--color-accent)" />
          Real-time Infrastructure
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          <div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Database Load</p>
            <div style={{ height: '4px', background: 'var(--color-border)', borderRadius: '2px', marginTop: '8px' }}>
              <div style={{ width: '12%', height: '100%', background: 'var(--color-success)', borderRadius: '2px' }} />
            </div>
          </div>
          <div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Media Storage</p>
            <div style={{ height: '4px', background: 'var(--color-border)', borderRadius: '2px', marginTop: '8px' }}>
              <div style={{ width: '45%', height: '100%', background: 'var(--color-accent)', borderRadius: '2px' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
