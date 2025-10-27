import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ user, children, roles }) => {
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (roles && !roles.includes(user.role)) {
    // Redirect to a safe page if user does not have the required role
    return <Navigate to="/dashboard" />;
  }

  return children;
};

export default ProtectedRoute;