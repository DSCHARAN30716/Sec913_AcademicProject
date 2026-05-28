/**
 * RBAC INTEGRATION GUIDE & EXAMPLE
 * ================================
 * 
 * Complete guide on how to integrate the RBAC system into your React application
 */

// ============================================================================
// 1. SETUP - Wrap your app with AuthProvider
// ============================================================================

/*
In your main.jsx or index.jsx file:

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { AuthProvider } from './hooks/useAuth'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)
*/

// ============================================================================
// 2. ROUTING EXAMPLE - Using React Router with RBAC
// ============================================================================

/*
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        
        {/* Protected routes with Layout */}
        <Route element={<Layout><Outlet /></Layout>}>
          <Route
            path="/dashboard"
            element={<ProtectedRoute component={Dashboard} path="/dashboard" />}
          />
          <Route
            path="/calendar"
            element={
              <ProtectedRoute
                component={CalendarPage}
                requiredModule="calendar"
                path="/calendar"
              />
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute
                component={AnalyticsPage}
                requiredModule="analytics"
                path="/analytics"
              />
            }
          />
        </Route>
        
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
*/

// ============================================================================
// 3. USING HOOKS IN COMPONENTS
// ============================================================================

/*
import { useAuth } from '../hooks/useAuth'
import { usePermission } from '../hooks/usePermission'

function MyComponent() {
  const { user, logout } = useAuth()
  const { canAccessModule, canPerform, isAdmin } = usePermission()
  
  // Check module access
  if (!canAccessModule('calendar')) {
    return <div>You don't have access to this module</div>
  }
  
  // Check specific permission
  if (!canPerform('create', 'event', null)) {
    return <div>You cannot create events</div>
  }
  
  return (
    <div>
      <p>Welcome, {user.name}!</p>
      {isAdmin() && <div>Admin Panel</div>}
    </div>
  )
}
*/

// ============================================================================
// 4. USING GUARD COMPONENTS
// ============================================================================

/*
import { RoleGuard, PermissionGuard, ActionGuard } from '../components/ProtectedRoute'

function Dashboard() {
  return (
    <div>
      {/* Show only to admins */}
      <RoleGuard roles="admin">
        <AdminPanel />
      </RoleGuard>
      
      {/* Show to Event Organizer or Admin */}
      <RoleGuard roles={['admin', 'event_organizer']}>
        <EventManagementSection />
      </RoleGuard>
      
      {/* Check specific permission */}
      <PermissionGuard permission="user:edit">
        <UserEditButton />
      </PermissionGuard>
      
      {/* Check if user can perform action on resource */}
      <ActionGuard
        action="edit"
        resourceType="event"
        resource={currentEvent}
        fallback={<p>You cannot edit this event</p>}
      >
        <EditEventForm />
      </ActionGuard>
    </div>
  )
}
*/

// ============================================================================
// 5. SAMPLE USER OBJECT STRUCTURE
// ============================================================================

const sampleUserObjects = {
  admin: {
    id: '1',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    permissions: [], // Automatically populated from role
    createdAt: '2024-01-01T00:00:00Z',
    lastLogin: '2024-05-25T10:30:00Z',
  },
  eventOrganizer: {
    id: '2',
    name: 'John Organizer',
    email: 'organizer@example.com',
    role: 'event_organizer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
    permissions: [],
    organizationId: 'org_123',
    eventsCount: 5,
    createdAt: '2024-02-15T00:00:00Z',
  },
  participant: {
    id: '3',
    name: 'Jane Participant',
    email: 'participant@example.com',
    role: 'participant',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane',
    permissions: [],
    joinedEventsCount: 12,
    createdAt: '2024-03-20T00:00:00Z',
  },
};

// ============================================================================
// 6. PERMISSION CHECK EXAMPLES IN COMPONENTS
// ============================================================================

/*
// Example 1: Event Management Component
function EventCard({ event }) {
  const { user } = useAuth()
  const { canPerform } = usePermission()
  
  const canEdit = canPerform('edit', 'event', event)
  const canDelete = canPerform('delete', 'event', event)
  
  return (
    <div>
      <h3>{event.name}</h3>
      {canEdit && <button>Edit Event</button>}
      {canDelete && <button>Delete Event</button>}
    </div>
  )
}

// Example 2: Analytics Dashboard
function AnalyticsPage() {
  const { canAccessModule, isAdmin } = usePermission()
  
  if (!canAccessModule('analytics')) {
    return <AccessDenied />
  }
  
  return (
    <div>
      {isAdmin() ? <GlobalAnalytics /> : <PersonalAnalytics />}
    </div>
  )
}

// Example 3: Task Management
function TaskList() {
  const { user } = useAuth()
  const { isEventOrganizer, canPerform } = usePermission()
  
  const tasks = isEventOrganizer
    ? getAllEventTasks() // Organizers can see event-related tasks
    : getUserTasks(user.id) // Participants only see their own
  
  return (
    <div>
      {tasks.map(task => (
        <div key={task.id}>
          <h4>{task.title}</h4>
          {canPerform('edit', 'task', task) && <EditButton />}
        </div>
      ))}
    </div>
  )
}
*/

// ============================================================================
// 7. API INTEGRATION WITH RBAC
// ============================================================================

/*
// Example API service with RBAC considerations
import { usePermission } from '../hooks/usePermission'

async function createEvent(eventData) {
  const { canPerform } = usePermission()
  
  if (!canPerform('create', 'event', null)) {
    throw new Error('You do not have permission to create events')
  }
  
  const response = await fetch('/api/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`
    },
    body: JSON.stringify(eventData)
  })
  
  return response.json()
}

async function updateEvent(eventId, eventData) {
  const { canPerform } = usePermission()
  const event = await getEvent(eventId)
  
  if (!canPerform('edit', 'event', event)) {
    throw new Error('You cannot edit this event')
  }
  
  const response = await fetch(`/api/events/${eventId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`
    },
    body: JSON.stringify(eventData)
  })
  
  return response.json()
}
*/

// ============================================================================
// 8. BEST PRACTICES FOR RBAC FRONTEND
// ============================================================================

const bestPractices = `
1. ALWAYS VALIDATE PERMISSIONS
   - Check permissions both in UI (for UX) and in API calls
   - Never rely only on UI permission checks for security
   - The backend should validate all permissions

2. USE GRANULAR PERMISSIONS
   - Don't just check roles, check specific permissions
   - Use ActionGuard for resource-specific access

3. KEEP PERMISSIONS IN CONSTANTS
   - Define all permissions in a centralized constants file
   - Makes it easy to audit and manage permissions
   - Easier to update when requirements change

4. MEMOIZE PERMISSION CHECKS
   - Permission checking is done in hooks with useMemo
   - This prevents unnecessary recalculations

5. IMPLEMENT PROPER LOADING STATES
   - Show loading while checking authentication
   - ProtectedRoute handles this automatically

6. PROVIDE GOOD FEEDBACK
   - Show appropriate error messages when access is denied
   - Differentiate between "not authenticated" and "not authorized"

7. LOG PERMISSION CHANGES
   - Log when users gain/lose permissions
   - Useful for auditing and debugging

8. TEST RBAC THOROUGHLY
   - Test each role with each module/feature
   - Test edge cases and permission boundaries
   - Test with actual API responses

9. CACHE PERMISSIONS WISELY
   - Cache user permissions in localStorage
   - Re-validate with backend periodically
   - Clear cache on logout

10. HANDLE PERMISSION UPDATES
    - When a user's role changes, update the UI
    - Use AuthContext to broadcast permission changes
    - Redirect if current page becomes inaccessible
`;

// ============================================================================
// 9. FOLDER STRUCTURE
// ============================================================================

const folderStructure = `
src/
├── components/
│   ├── Layout.jsx                  # Main layout with sidebar and role-based routing
│   ├── ProtectedRoute.jsx          # Route, Role, Permission, Action guard components
│   ├── Sidebar.jsx                 # Role-based sidebar with accessible modules
│   └── ... (other components)
├── constants/
│   └── roles.js                    # Role, module, and permission constants
├── hooks/
│   ├── useAuth.js                  # Authentication state management
│   ├── usePermission.js            # Permission checking hooks
│   └── ... (other hooks)
├── lib/
│   └── rbac.js                     # RBAC utility functions
├── pages/
│   ├── Login.jsx                   # Login page
│   ├── Dashboard.jsx               # Dashboard with role-specific content
│   └── ... (other pages)
├── services/
│   └── eventService.js             # API services
└── ... (other files)
`;

// ============================================================================
// 10. EXTENDING THE SYSTEM
// ============================================================================

const extensionGuide = `
ADDING A NEW ROLE:
1. Add role to ROLES in src/constants/roles.js
2. Add role label to ROLE_LABELS
3. Define modules the role can access in ROLE_PERMISSIONS
4. Update ROLE_DETAILED_PERMISSIONS if needed
5. Update your API backend to support the role

ADDING A NEW MODULE:
1. Add module to MODULES in src/constants/roles.js
2. Add config to MODULE_CONFIG (label, icon, path)
3. Update ROLE_PERMISSIONS to specify which roles can access it
4. Create the page component
5. Add route in your routing configuration

ADDING A NEW PERMISSION:
1. Add permission to PERMISSIONS in src/constants/roles.js
2. Add mapping in ROLE_DETAILED_PERMISSIONS
3. Use hasPermission() or PermissionGuard in components
4. Update API to check these permissions

CUSTOM PERMISSION LOGIC:
1. Extend canPerformAction() in src/lib/rbac.js for custom rules
2. Use ActionGuard with custom resource checks
3. Example: owner-based access, time-based permissions, etc.
`;

export {
  sampleUserObjects,
  bestPractices,
  folderStructure,
  extensionGuide,
};
