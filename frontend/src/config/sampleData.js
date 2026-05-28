/**
 * SAMPLE RBAC Configuration & Data Structures
 * Example JSON structures for users, roles, and permissions
 */

// ============================================================================
// Sample User Data - JSON Structure
// ============================================================================

export const sampleUsers = [
  {
    id: 'user_001',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    phone: '+1-555-0100',
    department: 'System Administration',
    status: 'active',
    lastLogin: '2024-05-25T14:30:00Z',
    createdAt: '2023-01-15T10:00:00Z',
    metadata: {
      timezone: 'UTC',
      language: 'en',
      theme: 'dark',
    },
  },
  {
    id: 'user_002',
    name: 'Michael Chen',
    email: 'michael.chen@example.com',
    role: 'event_organizer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael',
    phone: '+1-555-0101',
    organization: 'Tech Events Co.',
    status: 'active',
    lastLogin: '2024-05-24T18:45:00Z',
    createdAt: '2023-03-22T09:30:00Z',
    metadata: {
      timezone: 'PST',
      language: 'en',
      theme: 'dark',
      eventsCreated: 12,
      totalAttendees: 487,
    },
  },
  {
    id: 'user_003',
    name: 'Emma Davis',
    email: 'emma.davis@example.com',
    role: 'participant',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma',
    phone: '+1-555-0102',
    status: 'active',
    lastLogin: '2024-05-25T08:15:00Z',
    createdAt: '2024-01-10T14:20:00Z',
    metadata: {
      timezone: 'EST',
      language: 'en',
      theme: 'dark',
      eventsJoined: 8,
      interests: ['Technology', 'Business', 'Networking'],
    },
  },
];

// ============================================================================
// Sample Role Data - JSON Structure
// ============================================================================

export const sampleRoles = [
  {
    id: 'role_001',
    name: 'admin',
    label: 'Administrator',
    description: 'Full system access with all permissions',
    color: 'red',
    modules: [
      'dashboard',
      'calendar',
      'discovery',
      'analytics',
      'my_profile',
      'roles',
      'user_manager',
      'my_task',
      'task_manager',
    ],
    permissions: [
      'dashboard:view',
      'dashboard:edit',
      'calendar:view',
      'calendar:create',
      'calendar:edit_all',
      'calendar:delete_all',
      'discovery:view',
      'discovery:join',
      'analytics:view_all',
      'user:create',
      'user:edit',
      'user:delete',
      'user:view',
      'role:view',
      'role:edit',
      'role:create',
      'role:delete',
      'task:view_all',
      'task:create',
      'task:edit_all',
      'task:delete_all',
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-05-25T10:00:00Z',
  },
  {
    id: 'role_002',
    name: 'event_organizer',
    label: 'Event Organizer',
    description: 'Can manage own events and event-related tasks',
    color: 'blue',
    modules: [
      'dashboard',
      'calendar',
      'discovery',
      'analytics',
      'my_profile',
      'my_task',
      'task_manager',
    ],
    permissions: [
      'dashboard:view',
      'calendar:view',
      'calendar:create',
      'calendar:edit_own',
      'calendar:delete_own',
      'discovery:view',
      'discovery:join',
      'analytics:view_own',
      'task:view_own',
      'task:create',
      'task:edit_own',
      'task:delete_own',
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-05-25T10:00:00Z',
  },
  {
    id: 'role_003',
    name: 'participant',
    label: 'Participant',
    description: 'Can view events and manage own tasks',
    color: 'green',
    modules: [
      'dashboard',
      'calendar',
      'discovery',
      'my_profile',
      'my_task',
    ],
    permissions: [
      'dashboard:view',
      'calendar:view',
      'discovery:view',
      'discovery:join',
      'task:view_own',
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-05-25T10:00:00Z',
  },
];

// ============================================================================
// Sample Permissions Data - JSON Structure
// ============================================================================

export const samplePermissions = [
  // Dashboard Permissions
  {
    id: 'perm_001',
    name: 'dashboard:view',
    label: 'View Dashboard',
    module: 'dashboard',
    action: 'view',
    description: 'Access and view the dashboard',
  },
  {
    id: 'perm_002',
    name: 'dashboard:edit',
    label: 'Edit Dashboard',
    module: 'dashboard',
    action: 'edit',
    description: 'Edit dashboard settings and widgets',
  },

  // Calendar Permissions
  {
    id: 'perm_003',
    name: 'calendar:view',
    label: 'View Calendar',
    module: 'calendar',
    action: 'view',
    description: 'View events in the calendar',
  },
  {
    id: 'perm_004',
    name: 'calendar:create',
    label: 'Create Events',
    module: 'calendar',
    action: 'create',
    description: 'Create new events',
  },
  {
    id: 'perm_005',
    name: 'calendar:edit_own',
    label: 'Edit Own Events',
    module: 'calendar',
    action: 'edit',
    description: 'Edit events you created',
    scope: 'own',
  },
  {
    id: 'perm_006',
    name: 'calendar:edit_all',
    label: 'Edit All Events',
    module: 'calendar',
    action: 'edit',
    description: 'Edit all events in the system',
    scope: 'all',
  },
  {
    id: 'perm_007',
    name: 'calendar:delete_own',
    label: 'Delete Own Events',
    module: 'calendar',
    action: 'delete',
    description: 'Delete events you created',
    scope: 'own',
  },
  {
    id: 'perm_008',
    name: 'calendar:delete_all',
    label: 'Delete All Events',
    module: 'calendar',
    action: 'delete',
    description: 'Delete all events in the system',
    scope: 'all',
  },

  // Discovery Permissions
  {
    id: 'perm_009',
    name: 'discovery:view',
    label: 'Browse Events',
    module: 'discovery',
    action: 'view',
    description: 'Browse and search for events',
  },
  {
    id: 'perm_010',
    name: 'discovery:join',
    label: 'Join Events',
    module: 'discovery',
    action: 'join',
    description: 'Join and register for events',
  },

  // Analytics Permissions
  {
    id: 'perm_011',
    name: 'analytics:view_own',
    label: 'View Own Analytics',
    module: 'analytics',
    action: 'view',
    description: 'View analytics for own events',
    scope: 'own',
  },
  {
    id: 'perm_012',
    name: 'analytics:view_all',
    label: 'View All Analytics',
    module: 'analytics',
    action: 'view',
    description: 'View system-wide analytics',
    scope: 'all',
  },

  // User Management Permissions
  {
    id: 'perm_013',
    name: 'user:view',
    label: 'View Users',
    module: 'user_manager',
    action: 'view',
    description: 'View user information',
  },
  {
    id: 'perm_014',
    name: 'user:create',
    label: 'Create Users',
    module: 'user_manager',
    action: 'create',
    description: 'Create new user accounts',
  },
  {
    id: 'perm_015',
    name: 'user:edit',
    label: 'Edit Users',
    module: 'user_manager',
    action: 'edit',
    description: 'Edit user information',
  },
  {
    id: 'perm_016',
    name: 'user:delete',
    label: 'Delete Users',
    module: 'user_manager',
    action: 'delete',
    description: 'Delete user accounts',
  },

  // Role Management Permissions
  {
    id: 'perm_017',
    name: 'role:view',
    label: 'View Roles',
    module: 'roles',
    action: 'view',
    description: 'View role definitions',
  },
  {
    id: 'perm_018',
    name: 'role:create',
    label: 'Create Roles',
    module: 'roles',
    action: 'create',
    description: 'Create new roles',
  },
  {
    id: 'perm_019',
    name: 'role:edit',
    label: 'Edit Roles',
    module: 'roles',
    action: 'edit',
    description: 'Modify existing roles',
  },
  {
    id: 'perm_020',
    name: 'role:delete',
    label: 'Delete Roles',
    module: 'roles',
    action: 'delete',
    description: 'Delete role definitions',
  },

  // Task Permissions
  {
    id: 'perm_021',
    name: 'task:view_own',
    label: 'View Own Tasks',
    module: 'task_manager',
    action: 'view',
    description: 'View your own tasks',
    scope: 'own',
  },
  {
    id: 'perm_022',
    name: 'task:view_all',
    label: 'View All Tasks',
    module: 'task_manager',
    action: 'view',
    description: 'View all tasks in the system',
    scope: 'all',
  },
  {
    id: 'perm_023',
    name: 'task:create',
    label: 'Create Tasks',
    module: 'task_manager',
    action: 'create',
    description: 'Create new tasks',
  },
  {
    id: 'perm_024',
    name: 'task:edit_own',
    label: 'Edit Own Tasks',
    module: 'task_manager',
    action: 'edit',
    description: 'Edit your own tasks',
    scope: 'own',
  },
  {
    id: 'perm_025',
    name: 'task:edit_all',
    label: 'Edit All Tasks',
    module: 'task_manager',
    action: 'edit',
    description: 'Edit all tasks in the system',
    scope: 'all',
  },
  {
    id: 'perm_026',
    name: 'task:delete_own',
    label: 'Delete Own Tasks',
    module: 'task_manager',
    action: 'delete',
    description: 'Delete your own tasks',
    scope: 'own',
  },
  {
    id: 'perm_027',
    name: 'task:delete_all',
    label: 'Delete All Tasks',
    module: 'task_manager',
    action: 'delete',
    description: 'Delete all tasks in the system',
    scope: 'all',
  },
];

// ============================================================================
// Sample API Response Structure - Authenticate Response
// ============================================================================

export const sampleAuthResponse = {
  success: true,
  message: 'Login successful',
  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  user: {
    id: 'user_001',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    permissions: [
      'dashboard:view',
      'dashboard:edit',
      'calendar:view',
      'calendar:create',
      'calendar:edit_all',
      'calendar:delete_all',
      'discovery:view',
      'discovery:join',
      'analytics:view_all',
      'user:view',
      'user:create',
      'user:edit',
      'user:delete',
      'role:view',
      'role:create',
      'role:edit',
      'role:delete',
      'task:view_all',
      'task:create',
      'task:edit_all',
      'task:delete_all',
    ],
    metadata: {
      loginCount: 156,
      lastLoginIP: '192.168.1.1',
      theme: 'dark',
    },
  },
  expiresIn: 3600,
};

// ============================================================================
// Sample Event Data - For Permission Testing
// ============================================================================

export const sampleEvents = [
  {
    id: 'event_001',
    title: 'Annual Tech Conference 2024',
    description: 'The biggest tech conference of the year',
    organizerId: 'user_002',
    organizerName: 'Michael Chen',
    startDate: '2024-06-15T09:00:00Z',
    endDate: '2024-06-17T17:00:00Z',
    location: 'San Francisco Convention Center',
    capacity: 2000,
    registeredCount: 1847,
    status: 'published',
    visibility: 'public',
    createdAt: '2024-05-01T10:00:00Z',
    updatedAt: '2024-05-25T14:30:00Z',
  },
  {
    id: 'event_002',
    title: 'Team Building Workshop',
    description: 'Internal team building event',
    organizerId: 'user_002',
    organizerName: 'Michael Chen',
    startDate: '2024-06-10T14:00:00Z',
    endDate: '2024-06-10T18:00:00Z',
    location: 'Company Office',
    capacity: 50,
    registeredCount: 45,
    status: 'published',
    visibility: 'private',
    createdAt: '2024-05-20T11:00:00Z',
    updatedAt: '2024-05-25T09:15:00Z',
  },
];

// ============================================================================
// Sample Task Data - For Permission Testing
// ============================================================================

export const sampleTasks = [
  {
    id: 'task_001',
    title: 'Prepare speaker materials',
    description: 'Prepare slides and handouts for the keynote speech',
    userId: 'user_002',
    createdBy: 'user_001',
    eventId: 'event_001',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2024-06-10T23:59:59Z',
    createdAt: '2024-05-20T10:00:00Z',
    updatedAt: '2024-05-25T15:30:00Z',
  },
  {
    id: 'task_002',
    title: 'Register for conference',
    description: 'Complete registration for Tech Conference 2024',
    userId: 'user_003',
    createdBy: 'user_003',
    eventId: 'event_001',
    status: 'completed',
    priority: 'medium',
    dueDate: '2024-06-05T23:59:59Z',
    createdAt: '2024-05-18T14:00:00Z',
    completedAt: '2024-05-20T10:30:00Z',
    updatedAt: '2024-05-25T10:30:00Z',
  },
];

// ============================================================================
// API Endpoint Examples with RBAC
// ============================================================================

export const apiEndpointExamples = {
  authentication: {
    login: 'POST /api/auth/login',
    logout: 'POST /api/auth/logout',
    refresh: 'POST /api/auth/refresh-token',
    verify: 'GET /api/auth/verify',
  },
  users: {
    list: 'GET /api/users (Admin only)',
    get: 'GET /api/users/:id',
    create: 'POST /api/users (Admin only)',
    update: 'PUT /api/users/:id (Admin or self)',
    delete: 'DELETE /api/users/:id (Admin only)',
    changeRole: 'PUT /api/users/:id/role (Admin only)',
  },
  events: {
    list: 'GET /api/events',
    get: 'GET /api/events/:id',
    create: 'POST /api/events (Organizer+)',
    update: 'PUT /api/events/:id (Admin or owner)',
    delete: 'DELETE /api/events/:id (Admin or owner)',
    join: 'POST /api/events/:id/join (All users)',
    leave: 'POST /api/events/:id/leave (All users)',
    analytics: 'GET /api/events/:id/analytics (Admin or owner)',
  },
  tasks: {
    list: 'GET /api/tasks (Own or all if admin)',
    get: 'GET /api/tasks/:id (Own or admin)',
    create: 'POST /api/tasks (Organizer+)',
    update: 'PUT /api/tasks/:id (Admin or owner)',
    delete: 'DELETE /api/tasks/:id (Admin or owner)',
  },
};

export default {
  sampleUsers,
  sampleRoles,
  samplePermissions,
  sampleAuthResponse,
  sampleEvents,
  sampleTasks,
  apiEndpointExamples,
};
