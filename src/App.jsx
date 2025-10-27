
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import LeadsPage from '@/pages/LeadsPage';
import KanbanPage from '@/pages/KanbanPage';
import ProductsPage from '@/pages/ProductsPage';
import UsersPage from '@/pages/UsersPage';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/SupabaseAuthContext';

function App() {
  const { session, loading, user } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">Carregando...</div>;
  }

  return (
    <>
      <Helmet>
        <title>CRM 4SE - Gerencie seus Leads com Facilidade</title>
        <meta name="description" content="Sistema de CRM intuitivo para gerenciar leads, produtos e pipeline de vendas com visualização Kanban." />
      </Helmet>
      <Routes>
        <Route 
          path="/login" 
          element={!session ? <LoginPage /> : <Navigate to="/dashboard" />} 
        />
        <Route 
          path="/register" 
          element={!session ? <RegisterPage /> : <Navigate to="/dashboard" />} 
        />
        
        <Route 
          path="/dashboard" 
          element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} 
        />
        <Route 
          path="/leads" 
          element={<ProtectedRoute><LeadsPage /></ProtectedRoute>} 
        />
        <Route 
          path="/kanban" 
          element={<ProtectedRoute><KanbanPage /></ProtectedRoute>} 
        />
        <Route 
          path="/products" 
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <ProductsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to={session ? "/dashboard" : "/login"} />} />
      </Routes>
    </>
  );
}

export default App;
