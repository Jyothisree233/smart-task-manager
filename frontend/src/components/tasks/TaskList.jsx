import React, { useContext, useEffect } from 'react';
import { TaskContext } from '../../context/TaskContext';
import TaskCard from './TaskCard';

export default function TaskList({ onEditTask }) {
  const {
    tasks,
    loading,
    page,
    setPage,
    pagination,
    fetchTasks,
    search,
    statusFilter,
    priorityFilter,
    sortBy,
    sortOrder
  } = useContext(TaskContext);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks, page, search, statusFilter, priorityFilter, sortBy, sortOrder]);

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < pagination.pages) setPage(page + 1);
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="flex-center" style={{ minHeight: '300px', flexDirection: 'column', gap: '1rem' }}>
        <div className="pulse-glow" style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '3px solid rgba(255,255,255,0.06)',
          borderTopColor: 'var(--accent-purple)',
          animation: 'spin 1s linear infinite'
        }} />
        <span style={{ color: 'var(--text-secondary)' }}>Retrieving your tasks...</span>
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}} />
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Loading Overlay when page updates */}
      {loading && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10, 10, 15, 0.4)',
          zIndex: 10,
          backdropFilter: 'blur(2px)',
          borderRadius: '16px'
        }} />
      )}

      {tasks.length === 0 ? (
        <div className="glass-container flex-center animate-fade-in" style={{
          minHeight: '260px',
          flexDirection: 'column',
          padding: '2rem',
          textAlign: 'center'
        }}>
          <div className="flex-center" style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.03)',
            marginBottom: '1rem',
            color: 'var(--text-muted)'
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '0.25rem' }}>No Tasks Found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '360px' }}>
            Try adjusting your filters, searching for a different keyword, or add a brand new task.
          </p>
        </div>
      ) : (
        <>
          {/* Tasks Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2rem'
          }}>
            {tasks.map(task => (
              <TaskCard key={task._id} task={task} onEdit={onEditTask} />
            ))}
          </div>

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="flex-center" style={{ gap: '0.75rem', marginTop: '2rem' }}>
              <button
                onClick={handlePrevPage}
                disabled={page === 1}
                className="btn-secondary"
                style={{ padding: '0.5rem 1rem', opacity: page === 1 ? 0.4 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
              >
                Previous
              </button>

              <span style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--text-secondary)' }}>
                Page {page} of {pagination.pages}
              </span>

              <button
                onClick={handleNextPage}
                disabled={page === pagination.pages}
                className="btn-secondary"
                style={{ padding: '0.5rem 1rem', opacity: page === pagination.pages ? 0.4 : 1, cursor: page === pagination.pages ? 'not-allowed' : 'pointer' }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
