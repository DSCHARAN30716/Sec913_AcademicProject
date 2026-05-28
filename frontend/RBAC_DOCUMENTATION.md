# RBAC System - Complete Documentation

## Overview

A modern, production-ready Role-Based Access Control (RBAC) system for the Event Calendar Organizer frontend dashboard. Implements granular permission management with three roles (Admin, Event Organizer, Participant) and nine dashboard modules.

## Roles & Permissions Matrix

### Admin
- **Full system access**
- Access to all 9 modules
- Can manage users, roles, permissions, events, and tasks
- Can view system-wide analytics
- No restrictions

### Event Organizer
- **Event management focus**
- Access: Dashboard, Calendar, Discovery, Analytics, My Profile, My Task, Task Manager
- Can create and manage own events
- Can only view analytics for their own events
- Can manage event-related tasks
- Cannot access: Roles, User Manager

### Participant
- **Event discovery & participation**
- Access: Dashboard, Calendar, Discovery, My Profile, My Task
- Can view and join events
- Can view joined/registered events in calendar
- Can manage their own tasks
- Cannot access: Analytics, Roles, User Manager, Task Manager

## File Structure

```
src/
├── components/
│   ├── Layout.jsx              # Main layout wrapper with role-based routing
│   ├── ProtectedRoute.jsx      # Guards & protection components
│   ├── Sidebar.jsx             # Role-aware navigation sidebar
│   └── ...
├── constants/
│   └── roles.js                # Role, module, permission definitions
├── hooks/
│   ├── useAuth.js              # Authentication state management
│   ├── usePermission.js        # Permission checking utilities
│   └── ...
├── lib/
│   └── rbac.js                 # Core RBAC utility functions
├── pages/
│   ├── Login.jsx               # Authentication page
│   ├── Dashboard.jsx           # Role-specific dashboard
│   └── ...
└── RBAC_IMPLEMENTATION_GUIDE.js # Usage examples & integration guide
```

## Core Components

### 1. Constants (`src/constants/roles.js`)

**ROLES** - Define role identifiers
```javascript
{
  ADMIN: 'admin',
  EVENT_ORGANIZER: 'event_organizer',
  PARTICIPANT: 'participant'
}
```

**MODULES** - Define all available modules
```javascript
{
  DASHBOARD: 'dashboard',
  CALENDAR: 'calendar',
  DISCOVERY: 'discovery',
  ANALYTICS: 'analytics',
  MY_PROFILE: 'my_profile',
  ROLES: 'roles',
  USER_MANAGER: 'user_manager',
  MY_TASK: 'my_task',
  TASK_MANAGER: 'task_manager'
}
```

**ROLE_PERMISSIONS** - Map roles to accessible modules
```javascript
[ROLES.ADMIN]: [all modules],
[ROLES.EVENT_ORGANIZER]: [dashboard, calendar, discovery, analytics, my_profile, my_task, task_manager],
[ROLES.PARTICIPANT]: [dashboard, calendar, discovery, my_profile, my_task]
```

### 2. Utilities (`src/lib/rbac.js`)

**hasModuleAccess(userRole, module)**
- Check if user can access a specific module
- Returns boolean

**hasPermission(userRole, permission)**
- Check if user has a specific permission
- Returns boolean

**getAccessibleModules(userRole)**
- Get all modules accessible to a user
- Returns array of module names

**canPerformAction(userRole, action, resourceType, resource, currentUser)**
- Check if user can perform an action on a resource
- Supports owner-based access (edit/delete own only)
- Handles resource-specific logic

**isAuthorizedForRoute(userRole, routePath)**
- Check if user is authorized for a specific route
- Maps routes to required modules

### 3. Hooks

#### useAuth (`src/hooks/useAuth.js`)
```javascript
const { 
  user,           // Current user object
  loading,        // Loading state
  error,          // Error messages
  login,          // Login function
  logout,         // Logout function
  updateUser,     // Update user data
  checkAuth,      // Verify token
  isAuthenticated // Boolean flag
} = useAuth()
```

#### usePermission (`src/hooks/usePermission.js`)
```javascript
const {
  canAccessModule(module),           // Check module access
  hasPermission(permission),         // Check specific permission
  canPerform(action, type, resource),// Check action on resource
  getAccessibleModules(),            // Get all accessible modules
  isAdmin(),                         // Check if admin
  isEventOrganizer(),                // Check if organizer
  isParticipant(),                   // Check if participant
  getRole()                          // Get current role
} = usePermission()
```

### 4. Components

#### ProtectedRoute
```javascript
<ProtectedRoute
  component={ComponentName}
  requiredRole="admin"              // Optional: specific role required
  requiredModule="calendar"         // Optional: module required
  requiredPermission="user:edit"    // Optional: permission required
  path="/calendar"                  // Route path for validation
/>
```

#### RoleGuard
```javascript
<RoleGuard 
  roles={['admin', 'event_organizer']}  // Single role or array
  fallback={<AccessDenied />}           // Shown if not authorized
>
  <AdminPanel />
</RoleGuard>
```

#### PermissionGuard
```javascript
<PermissionGuard
  permission="user:create"          // Single permission
  fallback={<AccessDenied />}
>
  <CreateUserButton />
</PermissionGuard>
```

#### ActionGuard
```javascript
<ActionGuard
  action="edit"                     // create, read, update, delete
  resourceType="event"              // Resource type
  resource={currentEvent}           // The resource being checked
  fallback={<CannotEditMessage />}
>
  <EditForm />
</ActionGuard>
```

#### Sidebar
Role-aware sidebar component that:
- Shows only accessible modules based on user role
- Highlights active route
- Displays user profile section
- Includes logout functionality
- Responsive design with mobile menu

## Implementation Guide

### 1. Setup AuthProvider

```javascript
// main.jsx
import { AuthProvider } from './hooks/useAuth'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)
```

### 2. Protect Routes

```javascript
// App.jsx
import { ProtectedRoute } from './components/ProtectedRoute'

<Routes>
  <Route path="/login" element={<Login />} />
  <Route
    path="/calendar"
    element={
      <ProtectedRoute
        component={Calendar}
        requiredModule="calendar"
        path="/calendar"
      />
    }
  />
  {/* Admin-only routes */}
  <Route
    path="/users"
    element={
      <ProtectedRoute
        component={UserManager}
        requiredRole="admin"
        path="/users"
      />
    }
  />
</Routes>
```

### 3. Use in Components

```javascript
function MyComponent() {
  const { user } = useAuth()
  const { canAccessModule, canPerform } = usePermission()
  
  if (!canAccessModule('calendar')) {
    return <AccessDenied />
  }
  
  return (
    <div>
      {canPerform('create', 'event', null) && (
        <CreateEventButton />
      )}
    </div>
  )
}
```

### 4. Conditional Rendering with Guards

```javascript
function Dashboard() {
  return (
    <div>
      {/* Admin-only content */}
      <RoleGuard roles="admin">
        <SystemStats />
      </RoleGuard>
      
      {/* Event organizers and admins */}
      <RoleGuard roles={['admin', 'event_organizer']}>
        <EventManagement />
      </RoleGuard>
      
      {/* Everyone can see */}
      <PermissionGuard permission="dashboard:view">
        <DashboardContent />
      </PermissionGuard>
    </div>
  )
}
```

## Sample User Objects

### Admin User
```javascript
{
  id: '1',
  name: 'Admin User',
  email: 'admin@example.com',
  role: 'admin',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
  createdAt: '2024-01-01T00:00:00Z',
  lastLogin: '2024-05-25T10:30:00Z'
}
```

### Event Organizer User
```javascript
{
  id: '2',
  name: 'John Organizer',
  email: 'organizer@example.com',
  role: 'event_organizer',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
  organizationId: 'org_123',
  eventsCount: 5,
  createdAt: '2024-02-15T00:00:00Z'
}
```

### Participant User
```javascript
{
  id: '3',
  name: 'Jane Participant',
  email: 'participant@example.com',
  role: 'participant',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane',
  joinedEventsCount: 12,
  createdAt: '2024-03-20T00:00:00Z'
}
```

## Usage Patterns

### Check Module Access
```javascript
const { canAccessModule } = usePermission()

if (!canAccessModule('calendar')) {
  return <NotAuthorized />
}
```

### Check Specific Permission
```javascript
const { hasPermission } = usePermission()

const canEditUser = hasPermission('user:edit')
```

### Owner-Based Access (Event Edit)
```javascript
const { canPerform } = usePermission()

// Organizers can only edit their own events
const canEditEvent = canPerform('edit', 'event', event)
// Returns true if: user is admin OR user created the event
```

### Role-Based Conditional Content
```javascript
<RoleGuard roles={['admin', 'event_organizer']}>
  <CreateEventButton />
</RoleGuard>
```

### Render Based on Multiple Conditions
```javascript
<ActionGuard
  action="delete"
  resourceType="task"
  resource={task}
  fallback={<button disabled>Cannot delete</button>}
>
  <button>Delete Task</button>
</ActionGuard>
```

## Security Considerations

### Frontend Security
- ✅ Hides UI elements based on permissions (UX)
- ❌ Does NOT provide security by itself
- Always validate on the backend

### Backend Requirements
- Verify user role on every API request
- Check permissions before returning data
- Never trust frontend permission checks
- Log all permission changes
- Implement rate limiting

### Token Management
- Store JWT tokens in localStorage (or secure storage)
- Include token in all API requests
- Validate token expiry
- Refresh tokens periodically
- Clear tokens on logout

### Best Practices
1. Always double-check permissions in both UI and API
2. Don't expose sensitive operations to non-authenticated users
3. Log access attempts and permission denials
4. Regularly audit role assignments
5. Implement proper error handling
6. Use HTTPS for all communications
7. Implement CSRF protection

## Extending the System

### Adding a New Role
1. Add to `ROLES` constant
2. Add label to `ROLE_LABELS`
3. Define modules in `ROLE_PERMISSIONS`
4. Add permissions in `ROLE_DETAILED_PERMISSIONS`

### Adding a New Module
1. Add to `MODULES` constant
2. Add config to `MODULE_CONFIG` (label, icon, path)
3. Update `ROLE_PERMISSIONS` to specify access
4. Create page component
5. Add route protection

### Adding a New Permission
1. Add to `PERMISSIONS` constant
2. Map in `ROLE_DETAILED_PERMISSIONS`
3. Use `hasPermission()` in components
4. Add API validation

### Custom Permission Logic
Extend `canPerformAction()` in `src/lib/rbac.js`:
```javascript
case 'custom_resource':
  // Your custom logic here
  return resource?.ownerId === currentUser?.id
```

## Common Patterns

### Admin Dashboard
```javascript
<RoleGuard roles="admin" fallback={<NotAdmin />}>
  <AdminDashboard />
</RoleGuard>
```

### Edit Own Resource Only
```javascript
<ActionGuard
  action="edit"
  resourceType="event"
  resource={event}
  fallback={<CannotEdit />}
>
  <EditButton />
</ActionGuard>
```

### Organizer-Only Features
```javascript
<RoleGuard 
  roles={['admin', 'event_organizer']} 
  fallback={null}
>
  <CreateEventButton />
</RoleGuard>
```

### Feature Flags by Permission
```javascript
const showAnalytics = canAccessModule('analytics')
const canManageUsers = isAdmin()
const canCreateEvents = isEventOrganizer() || isAdmin()
```

## Troubleshooting

### Module not showing in sidebar
- Check `ROLE_PERMISSIONS` includes the role and module
- Verify user role is set correctly
- Check `usePermission()` hook returns correct role

### Protected route showing Unauthorized
- Verify user is logged in (check localStorage token)
- Check `isAuthorizedForRoute()` mapping
- Verify route path matches module config

### Permission guard not working
- Ensure `AuthProvider` wraps the component
- Check permission name in constants
- Verify user's role includes the permission

### User not seeing sidebar after login
- Check `useAuth()` returns user data
- Verify `isAuthenticated` is true
- Check localStorage has valid token

## Testing

### Test Each Role
- Test Admin with all modules
- Test Event Organizer with limited modules
- Test Participant with restricted modules

### Test Edge Cases
- Logout and try accessing protected routes
- Try accessing unauthorized modules
- Test permission validation on API calls
- Test role transitions

### Test Mobile Responsiveness
- Test sidebar collapse on mobile
- Test navigation on small screens
- Test guard components on mobile

## Performance Tips

1. Use `useMemo` in permission checks (already done)
2. Cache user role in localStorage
3. Lazy load role-restricted components
4. Minimize permission checks in render
5. Use permission results in useMemo

## Integration Checklist

- [ ] Add AuthProvider to main.jsx
- [ ] Create ProtectedRoute wrappers for all routes
- [ ] Update Sidebar with role-based navigation
- [ ] Add usePermission hooks to components
- [ ] Implement guard components for conditional rendering
- [ ] Connect to real API authentication
- [ ] Test all role combinations
- [ ] Implement proper error handling
- [ ] Add logging for permission changes
- [ ] Create backend permission validation
