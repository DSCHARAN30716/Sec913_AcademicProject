/**
 * usePermission Hook — RBAC disabled; all checks allow access.
 */

import { useMemo } from 'react';
import { useAuth } from './useAuth';

export const usePermission = () => {
  const { user } = useAuth();

  return useMemo(
    () => ({
      canAccessModule: () => true,
      hasPermission: () => true,
      canPerform: () => true,
      getAccessibleModules: () => [],
      isAdmin: () => true,
      isEventOrganizer: () => true,
      isParticipant: () => true,
      getRole: () => user?.role,
    }),
    [user?.role]
  );
};
