import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import StatCard from '../components/shared/StatCard';
import ProgressBar from '../components/shared/ProgressBar';
import { Trophy, Calendar, MapPin, Clock } from 'lucide-react';

const fetchStudentStats = async () => {
  const { data } = await api.get('/stats/summary');
  return data.data;
};

const StudentDashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['studentStats'],
    queryFn: fetchStudentStats,
  });

  return (
    <div className="dashboard animate-fade-in">
      <header className="page-header">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.03em' }}>Student Dashboard</h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '4px' }}>
          Your journey to mastery starts here.
        </p>
      </header>
      
      <div className="stat-grid">
        <div className="glass-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <header style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Trophy size={18} color="var(--color-accent)" />
            <span className="stat-label">Trick Mastery</span>
          </header>
          
          <ProgressBar 
            label="Overall Progress" 
            value={stats?.masteredTricks || 0} 
            max={stats?.totalTricks || 1} 
          />
          
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            {stats?.masteredTricks || 0} of {stats?.totalTricks || 0} core tricks mastered.
          </p>
        </div>

        <div className="glass-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <header style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={18} color="var(--color-accent)" />
            <span className="stat-label">Next Session</span>
          </header>
          
          <div className="stat-value" style={{ fontSize: '1.5rem', marginTop: '8px' }}>
            {stats?.nextSession?.schedule || 'Checking...'}
          </div>
          
          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              <MapPin size={14} /> {stats?.nextSession?.venue || 'TBD'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              <Clock size={14} /> {stats?.nextSession?.schedule?.split('-')[1] || 'TBD'}
            </div>
          </div>
        </div>
      </div>

      <section style={{ marginTop: '48px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '24px' }}>Recommended for you</h2>
        <div className="glass-card" style={{ opacity: 0.6, textAlign: 'center', padding: '40px' }}>
            <p>New tutorials based on your skill level are coming soon!</p>
        </div>
      </section>
    </div>
  );
};

export default StudentDashboard;
// Design Innovation: Using large typography for stats to enhance visual impact.

