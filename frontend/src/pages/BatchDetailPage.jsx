import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import StatCard from '../components/shared/StatCard';
import { Users, ChevronLeft, Calendar, MapPin } from 'lucide-react';

const fetchBatchDetail = async (id) => {
  const { data } = await api.get(`/batches/${id}`);
  return data.data;
};

const BatchDetailPage = () => {
  const { batchId } = useParams();

  const { data: batch, isLoading } = useQuery({
    queryKey: ['batch', batchId],
    queryFn: () => fetchBatchDetail(batchId),
    enabled: !!batchId,
  });

  if (isLoading) return <div className="main-content">Loading batch intelligence...</div>;

  return (
    <div className="dashboard animate-fade-in">
      <nav style={{ marginBottom: '24px' }}>
        <Link to="/coach" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: '0.875rem' }}>
          <ChevronLeft size={16} /> Back to Dashboard
        </Link>
      </nav>

      <div className="page-header">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900 }}>{batch?.name}</h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '8px' }}>{batch?.description}</p>
      </div>
      
      <div className="stat-grid">
        <StatCard 
          label="Attendance" 
          value="85%" 
          subtext="Consistent participation"
          delay="0.1s"
        />
        <div className="glass-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <header style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} color="var(--color-accent)" />
            <span className="stat-label">Location</span>
          </header>
          <div className="stat-value" style={{ fontSize: '1.5rem' }}>{batch?.venue}</div>
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>{batch?.schedule}</p>
        </div>
      </div>

      <section style={{ marginTop: '48px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Users size={20} color="var(--color-accent)" />
          Enrolled Students ({batch?.students?.length || 0})
        </h2>
        
        <div className="glass-card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '12px', color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Student</th>
                <th style={{ padding: '12px', color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Enrollment Date</th>
                <th style={{ padding: '12px', color: 'var(--color-text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {batch?.students?.map(student => (
                <tr key={student.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '16px 12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={student.avatar_url} alt={student.username} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
                    <span style={{ fontWeight: 600 }}>{student.username}</span>
                  </td>
                  <td style={{ padding: '16px 12px', fontSize: '0.875rem' }}>{new Date(student.enrolled_at).toLocaleDateString()}</td>
                  <td style={{ padding: '16px 12px' }}>
                    <span style={{ background: 'var(--color-success)', color: 'var(--color-bg)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.625rem', fontWeight: 800 }}>ACTIVE</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default BatchDetailPage;
// Design Innovation: Using gold accent to maintain brand consistency.

