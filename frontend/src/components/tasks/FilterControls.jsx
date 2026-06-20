import React, { useContext, useEffect, useState } from 'react';
import { TaskContext } from '../../context/TaskContext';
import useDebounce from '../../hooks/useDebounce';

export default function FilterControls({ onAddTask }) {
  const {
    setSearch,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    setPage,
  } = useContext(TaskContext);

  const [inputVal, setInputVal] = useState('');
  const debouncedSearch = useDebounce(inputVal, 400);

  // Sync debounced search input to context
  useEffect(() => {
    setSearch(debouncedSearch);
    setPage(1); // Reset page on search
  }, [debouncedSearch, setSearch, setPage]);

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handlePriorityChange = (e) => {
    setPriorityFilter(e.target.value);
    setPage(1);
  };

  const handleSortByChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    setPage(1);
  };

  return (
    <div className="glass-container animate-fade-in" style={{
      padding: '1.25rem',
      marginBottom: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      {/* Top row: search + create button */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            className="form-input"
            placeholder="Search tasks by title..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            style={{ paddingLeft: '2.75rem' }}
          />
        </div>

        <button onClick={onAddTask} className="btn-primary flex-center" style={{ gap: '0.5rem', padding: '0.75rem 1.25rem' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Task
        </button>
      </div>

      {/* Bottom row: filters + sorts */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.75rem',
        alignItems: 'center',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        paddingTop: '0.75rem'
      }}>
        {/* Status Filter */}
        <div style={{ flex: '1 1 140px' }}>
          <select value={statusFilter} onChange={handleStatusChange} className="form-input" style={{ background: 'var(--bg-secondary)', padding: '0.5rem 0.75rem' }}>
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div style={{ flex: '1 1 140px' }}>
          <select value={priorityFilter} onChange={handlePriorityChange} className="form-input" style={{ background: 'var(--bg-secondary)', padding: '0.5rem 0.75rem' }}>
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        {/* Sort By Dropdown */}
        <div style={{ flex: '1 1 160px' }}>
          <select value={sortBy} onChange={handleSortByChange} className="form-input" style={{ background: 'var(--bg-secondary)', padding: '0.5rem 0.75rem' }}>
            <option value="createdAt">Date Created</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority</option>
          </select>
        </div>

        {/* Sort Order Toggle */}
        <button onClick={toggleSortOrder} className="btn-secondary" style={{
          padding: '0.5rem 0.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem'
        }} title="Toggle Sort Order">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {sortOrder === 'desc' ? (
              <>
                <line x1="12" y1="5" x2="12" y2="19" />
                <polyline points="19 12 12 19 5 12" />
              </>
            ) : (
              <>
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </>
            )}
          </svg>
          {sortOrder === 'desc' ? 'Desc' : 'Asc'}
        </button>
      </div>
    </div>
  );
}
