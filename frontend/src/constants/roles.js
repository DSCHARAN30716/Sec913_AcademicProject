/**
 * Role and Permission Constants for RBAC System
 * Centralized definition of all roles and their permissions
 */

export const ROLES = {
  ADMIN: 'admin',
  EVENT_ORGANIZER: 'event_organizer',
  PARTICIPANT: 'participant',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.EVENT_ORGANIZER]: 'Event Organizer',
  [ROLES.PARTICIPANT]: 'Participant',
};

/**
 * Module/Feature Constants
 * These represent all available modules in the sidebar
 */
export const MODULES = {
  DASHBOARD: 'dashboard',
  CALENDAR: 'calendar',
  DISCOVERY: 'discovery',
  ANALYTICS: 'analytics',
  MY_PROFILE: 'my_profile',
  ROLES: 'roles',
  USER_MANAGER: 'user_manager',
  MY_TASK: 'my_task',
  TASK_MANAGER: 'task_manager',
};

/**
 * Module Labels and Icons
 */
export const MODULE_CONFIG = {
  [MODULES.DASHBOARD]: {
    label: 'Dashboard',
    icon: 'LayoutDashboard',
    path: '/dashboard',
  },
  [MODULES.CALENDAR]: {
    label: 'Calendar',
    icon: 'Calendar',
    path: '/calendar',
  },
  [MODULES.DISCOVERY]: {
    label: 'Discovery',
    icon: 'Search',
    path: '/discovery',
  },
  [MODULES.ANALYTICS]: {
    label: 'Analytics',
    icon: 'BarChart3',
    path: '/analytics',
  },
  [MODULES.MY_PROFILE]: {
    label: 'My Profile',
    icon: 'User',
    path: '/profile',
  },
  [MODULES.ROLES]: {
    label: 'Roles',
    icon: 'Shield',
    path: '/roles',
  },
  [MODULES.USER_MANAGER]: {
    label: 'User Manager',
    icon: 'Users',
    path: '/users',
  },
  [MODULES.MY_TASK]: {
    label: 'My Task',
    icon: 'CheckCircle2',
    path: '/my-tasks',
  },
  [MODULES.TASK_MANAGER]: {
    label: 'Task Manager',
    icon: 'ListTodo',
    path: '/tasks',
  },
};

/**
 * Role-Permission Matrix
 * Defines which modules each role has access to
 */
export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    MODULES.DASHBOARD,
    MODULES.CALENDAR,
    MODULES.DISCOVERY,
    MODULES.ANALYTICS,
    MODULES.MY_PROFILE,
    MODULES.ROLES,
    MODULES.USER_MANAGER,
    MODULES.MY_TASK,
    MODULES.TASK_MANAGER,
  ],
  [ROLES.EVENT_ORGANIZER]: [
    MODULES.DASHBOARD,
    MODULES.CALENDAR,
    MODULES.DISCOVERY,
    MODULES.ANALYTICS,
    MODULES.MY_PROFILE,
    MODULES.MY_TASK,
    MODULES.TASK_MANAGER,
  ],
  [ROLES.PARTICIPANT]: [
    MODULES.DASHBOARD,
    MODULES.CALENDAR,
    MODULES.DISCOVERY,
    MODULES.MY_PROFILE,
    MODULES.MY_TASK,
  ],
};

/**
 * Granular Permission Actions
 * For more fine-grained permission control beyond module access
 */
export const PERMISSIONS = {
  // Dashboard permissions
  DASHBOARD_VIEW: 'dashboard:view',
  DASHBOARD_EDIT: 'dashboard:edit',

  // Calendar permissions
  CALENDAR_VIEW: 'calendar:view',
  CALENDAR_CREATE: 'calendar:create',
  CALENDAR_EDIT_OWN: 'calendar:edit_own',
  CALENDAR_EDIT_ALL: 'calendar:edit_all',
  CALENDAR_DELETE_OWN: 'calendar:delete_own',
  CALENDAR_DELETE_ALL: 'calendar:delete_all',

  // Discovery permissions
  DISCOVERY_VIEW: 'discovery:view',
  DISCOVERY_JOIN: 'discovery:join',

  // Analytics permissions
  ANALYTICS_VIEW_OWN: 'analytics:view_own',
  ANALYTICS_VIEW_ALL: 'analytics:view_all',

  // User management
  USER_CREATE: 'user:create',
  USER_EDIT: 'user:edit',
  USER_DELETE: 'user:delete',
  USER_VIEW: 'user:view',

  // Role management
  ROLE_VIEW: 'role:view',
  ROLE_EDIT: 'role:edit',
  ROLE_CREATE: 'role:create',
  ROLE_DELETE: 'role:delete',

  // Task management
  TASK_VIEW_OWN: 'task:view_own',
  TASK_VIEW_ALL: 'task:view_all',
  TASK_CREATE: 'task:create',
  TASK_EDIT_OWN: 'task:edit_own',
  TASK_EDIT_ALL: 'task:edit_all',
  TASK_DELETE_OWN: 'task:delete_own',
  TASK_DELETE_ALL: 'task:delete_all',
};

/**
 * Detailed Permission Matrix
 * Maps roles to specific granular permissions
 */
export const ROLE_DETAILED_PERMISSIONS = {
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
  [ROLES.EVENT_ORGANIZER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.CALENDAR_VIEW,
    PERMISSIONS.CALENDAR_CREATE,
    PERMISSIONS.CALENDAR_EDIT_OWN,
    PERMISSIONS.CALENDAR_DELETE_OWN,
    PERMISSIONS.DISCOVERY_VIEW,
    PERMISSIONS.DISCOVERY_JOIN,
    PERMISSIONS.ANALYTICS_VIEW_OWN,
    PERMISSIONS.MY_TASK,
    PERMISSIONS.TASK_VIEW_OWN,
    PERMISSIONS.TASK_CREATE,
    PERMISSIONS.TASK_EDIT_OWN,
    PERMISSIONS.TASK_DELETE_OWN,
  ],
  [ROLES.PARTICIPANT]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.CALENDAR_VIEW,
    PERMISSIONS.DISCOVERY_VIEW,
    PERMISSIONS.DISCOVERY_JOIN,
    PERMISSIONS.TASK_VIEW_OWN,
  ],
};
