/**
 * Access helpers — RBAC disabled; all authenticated users have full access.
 */

export const hasModuleAccess = () => true;

export const hasPermission = () => true;

export const getAccessibleModules = () => [];

export const canPerformAction = () => true;

export const filterModulesByRole = (_userRole, moduleList) => moduleList || {};

export const isAuthorizedForRoute = () => true;
