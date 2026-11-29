import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import type { Role } from '@/types/auth';

interface RequireRoleProps {
  allowedRoles: Role[];
  children: React.ReactNode;
  fallbackPath?: string;
}

export const RequireRole: React.FC<RequireRoleProps> = ({
  allowedRoles,
  children,
  fallbackPath = '/dashboard',
}) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};
