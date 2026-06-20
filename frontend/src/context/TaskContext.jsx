import React, { createContext, useState, useEffect, useCallback } from 'react';
import API from '../services/api';

export const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filter & Search & Pagination state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit] = useState(6); // 6 tasks per page looks great on grid
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 6,
    total: 0,
    pages: 1,
  });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit,
        sortBy,
        sortOrder,
      };

      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const response = await API.get('/tasks', { params });
      setTasks(response.data.data);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tasks.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, priorityFilter, sortBy, sortOrder]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await API.get('/tasks/stats');
      setStats(response.data.data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    }
  }, []);

  const createTask = async (taskData) => {
    setLoading(true);
    try {
      await API.post('/tasks', taskData);
      fetchTasks();
      fetchStats();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (id, taskData) => {
    setLoading(true);
    try {
      await API.put(`/tasks/${id}`, taskData);
      fetchTasks();
      fetchStats();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id) => {
    setLoading(true);
    try {
      await API.delete(`/tasks/${id}`);
      fetchTasks();
      fetchStats();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        loading,
        error,
        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        priorityFilter,
        setPriorityFilter,
        sortBy,
        setSortBy,
        sortOrder,
        setSortOrder,
        page,
        setPage,
        pagination,
        fetchTasks,
        fetchStats,
        createTask,
        updateTask,
        deleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};
