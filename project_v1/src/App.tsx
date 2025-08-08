import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import LandingPage from './components/pages/LandingPage';
import LoginPage from './components/pages/LoginPage';
import RegisterPage from './components/pages/RegisterPage';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Dashboard from './components/pages/Dashboard';
import Vehicles from './components/pages/Vehicles';
import Services from './components/pages/Services';
import Appointments from './components/pages/Appointments';
import ServiceOrders from './components/pages/ServiceOrders';
import Reports from './components/pages/Reports';
import Users from './components/pages/Users';
import Settings from './components/pages/Settings';
import RegistrationDebug from './components/debug/RegistrationDebug';
import SupabaseConnectionTest from './components/debug/SupabaseConnectionTest';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/debug" element={<RegistrationDebug />} />
          <Route path="/supabase-test" element={<SupabaseConnectionTest />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard/*" element={
            <ProtectedRoute>
              <DashboardApp />
            </ProtectedRoute>
          } />
          
          {/* Redirect any unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

// Separate component for the dashboard app to avoid circular dependencies
const DashboardApp: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const { user } = useAuth();

  if (!user) return null;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard userRole={user.role} />;
      case 'vehicles':
        return <Vehicles userRole={user.role} />;
      case 'services':
        return <Services userRole={user.role} />;
      case 'appointments':
        return <Appointments userRole={user.role} />;
      case 'service-orders':
        return <ServiceOrders userRole={user.role} />;
      case 'reports':
        return <Reports userRole={user.role} />;
      case 'users':
        return <Users userRole={user.role} />;
      case 'settings':
        return <Settings userRole={user.role} />;
      default:
        return <Dashboard userRole={user.role} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        userRole={user.role}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;