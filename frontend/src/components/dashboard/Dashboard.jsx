import React, { useContext, useEffect } from 'react';
import { TaskContext } from '../../context/TaskContext';

export default function Dashboard() {
  const { stats, fetchStats } = useContext(TaskContext);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (!stats) {
    return (
      <div className="flex-center" style={{ minHeight: '120px' }}>
        <div style={{ color: 'var(--text-secondary)' }}>Loading statistics...</div>
      </div>
    );
  }

  const completionPercentage = stats.total > 0
    ? Math.round((stats.status.Completed / stats.total) * 100)
    : 0;

  return (
    <div className="animate-fade-in" style={{ marginBottom: '2rem' }}>
      {/* Welcome & Progress Overview */}
      <div className="glass-container" style={{
        padding: '1.75rem 2rem',
        marginBottom: '2rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.5rem'
      }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>
            Your Productivity Hub
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Here is a breakdown of your current status and progress.
          </p>
        </div>

        {/* Completion Progress bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', minWidth: '280px', flex: '1 1 300px', justifyContent: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.35rem' }}>
              <span>Task Completion</span>
              <span className="gradient-text">{completionPercentage}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', overflow: 'hidden' }}>
              <div style={{
                width: `${completionPercentage}%`,
                height: '100%',
                background: 'var(--accent-gradient)',
                borderRadius: '10px',
                transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
              }} />
            </div>
          </div>
          <div className="flex-center" style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            border: '3px solid rgba(255,255,255,0.06)',
            borderTopColor: 'var(--accent-purple)',
            fontSize: '1rem',
            fontWeight: '700'
          }}>
            {stats.status.Completed}/{stats.total}
          </div>
        </div>
      </div>

      {/* Grid of stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem'
      }}>
        {/* Pending Card */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="flex-center" style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            color: 'var(--color-pending)'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pending</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.1rem' }}>{stats.status.Pending}</div>
          </div>
        </div>

        {/* In Progress Card */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="flex-center" style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            color: 'var(--color-progress)'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>In Progress</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.1rem' }}>{stats.status.InProgress}</div>
          </div>
        </div>

        {/* Completed Card */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="flex-center" style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            color: 'var(--color-completed)'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Completed</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.1rem' }}>{stats.status.Completed}</div>
          </div>
        </div>

        {/* Overdue Alert Card */}
        <div className="glass-card" style={{
          padding: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          border: stats.overdue > 0 ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--border-glass)',
          background: stats.overdue > 0 ? 'rgba(239, 68, 68, 0.05)' : 'rgba(27, 27, 47, 0.5)'
        }}>
          <div className="flex-center" style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: stats.overdue > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            color: stats.overdue > 0 ? 'var(--color-high)' : 'var(--text-secondary)'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Overdue</div>
            <div style={{
              fontSize: '1.75rem',
              fontWeight: '800',
              marginTop: '0.1rem',
              color: stats.overdue > 0 ? '#ef4444' : 'inherit'
            }}>{stats.overdue}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
