import React, { useContext } from 'react';
import { TaskContext } from '../../context/TaskContext';

export default function TaskCard({ task, onEdit }) {
  const { deleteTask, updateTask } = useContext(TaskContext);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      await deleteTask(task._id);
    }
  };

  const cycleStatus = async (e) => {
    e.stopPropagation();
    let nextStatus = 'Pending';
    if (task.status === 'Pending') nextStatus = 'In Progress';
    else if (task.status === 'In Progress') nextStatus = 'Completed';
    else if (task.status === 'Completed') nextStatus = 'Pending';

    await updateTask(task._id, { status: nextStatus });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';

  return (
    <div className="glass-card animate-fade-in" style={{
      padding: '1.25rem',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      minHeight: '200px',
      position: 'relative',
      opacity: task.status === 'Completed' ? 0.85 : 1
    }}>
      <div>
        {/* Badges row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span
            onClick={cycleStatus}
            className={`badge badge-${task.status.toLowerCase().replace(/\s+/g, '')}`}
            style={{ cursor: 'pointer', userSelect: 'none' }}
            title="Click to change status"
          >
            {task.status}
          </span>
          <span className={`badge badge-${task.priority.toLowerCase()}`}>
            {task.priority}
          </span>
        </div>

        {/* Task Title */}
        <h3 style={{
          fontSize: '1.125rem',
          fontWeight: '600',
          marginBottom: '0.5rem',
          textDecoration: task.status === 'Completed' ? 'line-through' : 'none',
          color: task.status === 'Completed' ? 'var(--text-secondary)' : 'var(--text-primary)'
        }}>
          {task.title}
        </h3>

        {/* Task Description */}
        <p style={{
          fontSize: '0.9rem',
          color: 'var(--text-secondary)',
          marginBottom: '1.25rem',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {task.description || <i>No description</i>}
        </p>
      </div>

      {/* Due Date & Action Buttons row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        paddingTop: '0.75rem',
        marginTop: '0.5rem'
      }}>
        {/* Due Date */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          fontSize: '0.8rem',
          color: isOverdue ? '#ef4444' : 'var(--text-muted)',
          fontWeight: isOverdue ? '600' : 'normal'
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          {formatDate(task.dueDate)}
        </div>

        {/* Action icons */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => onEdit(task)} className="btn-secondary" style={{
            padding: '0.35rem',
            borderRadius: '6px',
            borderColor: 'transparent',
            display: 'flex',
            alignItems: 'center'
          }} title="Edit Task">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </button>
          <button onClick={handleDelete} className="btn-secondary" style={{
            padding: '0.35rem',
            borderRadius: '6px',
            borderColor: 'transparent',
            display: 'flex',
            alignItems: 'center'
          }} title="Delete Task">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
