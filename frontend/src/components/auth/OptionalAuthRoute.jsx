import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

// Route that allows both authenticated and unauthenticated users
// Useful for pages that show different content based on auth status
const OptionalAuthRoute = ({ children }) => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Always render children, regardless of auth status
  return children;
};

export default OptionalAuthRoute;

