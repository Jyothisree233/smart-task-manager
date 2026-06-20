import React, { useContext, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { TaskContext, TaskProvider } from './context/TaskContext';
import Navbar from './components/common/Navbar';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import Dashboard from './components/dashboard/Dashboard';
import FilterControls from './components/tasks/FilterControls';
import TaskList from './components/tasks/TaskList';
import TaskModal from './components/tasks/TaskModal';

function ProtectedRoute({ children }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="flex-center animate-fade-in" style={{ minHeight: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '3px solid rgba(255,255,255,0.06)',
          borderTopColor: 'var(--accent-purple)',
          animation: 'spin 1s linear infinite'
        }} />
        <span>Restoring your session...</span>
        <style dangerouslySetInnerHTML={{__html: `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null;

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function MainDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Dashboard />
        <FilterControls onAddTask={handleAddTask} />
        <TaskList onEditTask={handleEditTask} />
        <TaskModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          task={editingTask}
        />
      </main>
    </div>
  );
}

function AuthPageWrapper({ isRegister }) {
  const navigate = useNavigate();

  const handleToggle = () => {
    if (isRegister) {
      navigate('/login');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="app-layout flex-center" style={{ minHeight: '100vh' }}>
      {isRegister ? (
        <RegisterForm onToggleMode={handleToggle} />
      ) : (
        <LoginForm onToggleMode={handleToggle} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <Router>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <AuthPageWrapper isRegister={false} />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <AuthPageWrapper isRegister={true} />
                </PublicRoute>
              }
            />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </TaskProvider>
    </AuthProvider>
  );
}
