# RBAC System Architecture

## 🏗️ System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         React Application                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   AuthProvider (Context)                  │   │
│  │  • Manages user state (login, logout, permissions)       │   │
│  │  • Stores auth token in localStorage                    │   │
│  │  • Provides AuthContext to child components             │   │
│  └──────────────────────────────────────────────────────────┘   │
│                            │                                      │
│         ┌──────────────────┼──────────────────┐                 │
│         │                  │                  │                 │
│         ▼                  ▼                  ▼                 │
│  ┌────────────┐    ┌────────────┐    ┌────────────┐           │
│  │  useAuth() │    │    Layout  │    │  Routes    │           │
│  │            │    │            │    │            │           │
│  │ Returns:   │    │ • Sidebar  │    │ Protected  │           │
│  │ • user     │    │ • Main     │    │ Routes     │           │
│  │ • login    │    │ • Footer   │    │ Guarded    │           │
│  │ • logout   │    │            │    │            │           │
│  └────────────┘    └────────────┘    └────────────┘           │
│         │                  │                  │                 │
│         └──────────────────┼──────────────────┘                │
│                            │                                   │
│                            ▼                                   │
│              ┌────────────────────────────┐                   │
│              │   usePermission() Hook      │                   │
│              │                            │                   │
│              │ Checks permissions using:  │                   │
│              │ • hasModuleAccess()        │                   │
│              │ • hasPermission()          │                   │
│              │ • canPerformAction()       │                   │
│              │ • getAccessibleModules()   │                   │
│              │ • isAdmin/isEventOrganizer │                   │
│              │   /isParticipant()         │                   │
│              └────────────────────────────┘                   │
│                            │                                   │
│         ┌──────────────────┼──────────────────┐               │
│         │                  │                  │               │
│         ▼                  ▼                  ▼               │
│  ┌────────────┐    ┌────────────┐    ┌────────────┐         │
│  │RoleGuard   │    │Permission  │    │ActionGuard │         │
│  │            │    │Guard       │    │            │         │
│  │ Show/hide  │    │            │    │ Check      │         │
│  │ based on   │    │ Show/hide  │    │ resource   │         │
│  │ role       │    │ based on   │    │ ownership  │         │
│  │            │    │ permission │    │            │         │
│  └────────────┘    └────────────┘    └────────────┘         │
│         │                  │                  │               │
│         └──────────────────┼──────────────────┘              │
│                            │                                  │
│                            ▼                                  │
│              ┌────────────────────────────┐                  │
│              │    Components with         │                  │
│              │    Permission Checks       │                  │
│              │                            │                  │
│              │ • Sidebar                  │                  │
│              │ • EventCard                │                  │
│              │ • TaskList                 │                  │
│              │ • Analytics                │                  │
│              │ • etc.                     │                  │
│              └────────────────────────────┘                  │
│                                                               │
└─────────────────────────────────────────────────────────────────┘
```

## 📊 Data Flow Diagram

```
User Login Request
       │
       ▼
┌──────────────────┐
│  Login Component │
│  (email/password)│
└────────┬─────────┘
         │
         ▼
┌──────────────────────────┐
│   useAuth().login()      │
│   (authenticates)        │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Backend API Response    │
│  • JWT Token             │
│  • User Object           │
│  • Role                  │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  AuthContext Updated with:       │
│  • user (including role)         │
│  • token → localStorage          │
│  • isAuthenticated = true        │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  usePermission() recalculates:   │
│  • Gets user role                │
│  • Gets accessible modules       │
│  • Memoizes permission checks    │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Sidebar re-renders:             │
│  • Filters modules based on role │
│  • Shows only accessible items   │
│  • Displays user info            │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Route Protection:               │
│  • ProtectedRoute checks auth    │
│  • Verifies module access        │
│  • Allows/denies access          │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Component Rendering:            │
│  • Guards show/hide elements     │
│  • Uses canPerform() checks      │
│  • Displays role-specific UI     │
└──────────────────────────────────┘
```

## 🔄 Permission Check Flow

```
Component needs to check permission:

    canAccessModule('calendar')?
              │
              ▼
    ┌─────────────────────┐
    │  usePermission()    │
    │  • Gets user role   │
    │  • Checks ROLE_     │
    │    PERMISSIONS      │
    └────────┬────────────┘
             │
             ▼
    ┌─────────────────────┐
    │  hasModuleAccess()  │
    │  (in rbac.js)       │
    └────────┬────────────┘
             │
             ▼
    ┌─────────────────────┐
    │  Lookup in          │
    │  ROLE_PERMISSIONS   │
    │  [role][module]     │
    └────────┬────────────┘
             │
             ▼
    ┌─────────────────────┐
    │  Return boolean     │
    │  (true/false)       │
    └────────┬────────────┘
             │
             ▼
    ┌─────────────────────┐
    │  Render or hide UI  │
    │  based on result    │
    └─────────────────────┘
```

## 🗂️ Component Hierarchy

```
App
│
├── AuthProvider
│   │
│   └── Layout
│       │
│       ├── Sidebar (shows modules based on role)
│       │   ├── Dashboard Link
│       │   ├── Calendar Link
│       │   ├── Discovery Link
│       │   ├── Analytics Link (conditional)
│       │   ├── My Profile Link
│       │   ├── Roles Link (conditional)
│       │   ├── User Manager Link (conditional)
│       │   ├── My Task Link
│       │   └── Task Manager Link (conditional)
│       │
│       └── Main Content
│           ├── ProtectedRoute
│           │   └── Dashboard (with RoleGuard inside)
│           │       ├── AdminDashboard (RoleGuard: admin)
│           │       ├── OrganizerDashboard (RoleGuard: event_organizer)
│           │       └── ParticipantDashboard (RoleGuard: participant)
│           │
│           ├── ProtectedRoute
│           │   └── Calendar
│           │       └── EventCard (ActionGuard for edit/delete)
│           │
│           ├── ProtectedRoute
│           │   └── Analytics (PermissionGuard)
│           │
│           └── ...more protected routes
```

## 🎯 Role Permission Matrix (Technical)

```
┌─────────────────┬──────────┬─────────────────┬─────────────┐
│ Module          │ Admin    │ Event Organizer │ Participant │
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ Dashboard       │ ✅ Full  │ ✅ Full         │ ✅ Limited  │
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ Calendar        │ ✅ All   │ ✅ Own only     │ ✅ View     │
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ Discovery       │ ✅ Full  │ ✅ Full         │ ✅ Browse   │
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ Analytics       │ ✅ All   │ ✅ Own only     │ ❌ None     │
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ My Profile      │ ✅ Own   │ ✅ Own          │ ✅ Own      │
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ Roles           │ ✅ Full  │ ❌ No access    │ ❌ No access│
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ User Manager    │ ✅ Full  │ ❌ No access    │ ❌ No access│
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ My Task         │ ✅ Full  │ ✅ Full         │ ✅ Own      │
├─────────────────┼──────────┼─────────────────┼─────────────┤
│ Task Manager    │ ✅ Full  │ ✅ Event tasks  │ ❌ No access│
└─────────────────┴──────────┴─────────────────┴─────────────┘
```

## 🔐 Security Layers

```
Layer 1: Frontend UI (UX)
┌─────────────────────────────────────────────────────────┐
│ • Sidebar hides modules based on role                   │
│ • Buttons disabled for unauthorized users               │
│ • Routes blocked by ProtectedRoute                      │
│ • Guards conditionally render content                   │
└─────────────────────────────────────────────────────────┘
        ▼ (User cannot see unauthorized options)
        
Layer 2: Frontend Route Protection
┌─────────────────────────────────────────────────────────┐
│ • ProtectedRoute checks authentication                  │
│ • ProtectedRoute checks module access                   │
│ • Redirects to login/unauthorized page                  │
└─────────────────────────────────────────────────────────┘
        ▼ (User cannot navigate to unauthorized routes)
        
Layer 3: API Requests
┌─────────────────────────────────────────────────────────┐
│ • JWT token included in all requests                    │
│ • Backend validates token                               │
│ • Backend checks permissions                            │
└─────────────────────────────────────────────────────────┘
        ▼ (User cannot access unauthorized data)
        
Layer 4: Backend Validation (CRITICAL!)
┌─────────────────────────────────────────────────────────┐
│ • Backend validates user role on every request          │
│ • Backend checks database permissions                   │
│ • Backend logs all access attempts                      │
│ • Backend enforces business logic rules                 │
└─────────────────────────────────────────────────────────┘
        ▼ (REAL SECURITY - Frontend can be bypassed)

⚠️  IMPORTANT: Layers 1-3 are for UX only!
    Layer 4 is where ACTUAL SECURITY happens!
    Never trust frontend permission checks!
```

## 📦 State Management Flow

```
Authentication State Flow:
━━━━━━━━━━━━━━━━━━━━━━━━━

1. Initial Load
   └─→ checkAuth() called
       └─→ Verify stored token
           └─→ Set user or clear auth

2. User Login
   └─→ login() called with credentials
       └─→ API authenticate
           └─→ Store token + user
               └─→ Update context
                   └─→ Redirect to dashboard

3. Component Needs Permissions
   └─→ usePermission() hook called
       └─→ Gets user role from context
           └─→ Checks against constants
               └─→ Returns permission boolean
                   └─→ Component renders/hides UI

4. User Logout
   └─→ logout() called
       └─→ Clear token + user
           └─→ Update context
               └─→ Redirect to login

5. Token Expires
   └─→ API returns 401
       └─→ Clear auth state
           └─→ Redirect to login
               └─→ Request new login
```

## 🔄 Permission Resolution Order

```
When checking if user can do something:

1. Is user authenticated?
   No  → Redirect to login
   Yes → Continue

2. Is user an admin?
   Yes → Grant permission
   No  → Continue

3. Does role have module access?
   No  → Show unauthorized
   Yes → Continue

4. For specific permissions:
   Does role have permission?
   No  → Show unauthorized
   Yes → Continue

5. For resource actions:
   Does user own resource?
   Yes → Grant permission
   No  → Check if admin
        Yes → Grant permission
        No  → Deny permission

6. Render UI based on result
   Show content or fallback
```

## 📡 API Integration Points

```
Frontend Components      →    API Calls    →    Backend Validation
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

useAuth().login()       →    POST /auth/login    →    Verify credentials
                                                      Return JWT + user
                        ↓
Store token in          
localStorage

usePermission().        →    GET /api/events    →    Filter by user access
canAccessModule()                                     Return authorized events
                        ↓
Display in Sidebar

canPerform()            →    PUT /api/events/id  →   Verify user owns event
edit event                                           or is admin
                        ↓
Send update request

logout()               →    POST /auth/logout    →    Invalidate token
                                                     Clear sessions
                        ↓
Clear localStorage
Redirect to login
```

## 🎨 UI Rendering Decision Tree

```
User visits protected page
         │
         ▼
Is user authenticated?
    ├─ No  → Show Login Page
    └─ Yes → Continue
         │
         ▼
Does user have module access?
    ├─ No  → Show Unauthorized (403)
    └─ Yes → Continue
         │
         ▼
Is route public?
    ├─ Yes → Render component
    └─ No  → Check specific permissions
         │
         ▼
Render component with:
├─ RoleGuard for role-specific content
├─ PermissionGuard for permission-specific content
├─ ActionGuard for resource-specific content
└─ Conditional buttons/UI based on checks
         │
         ▼
User sees role-appropriate UI
```

---

This architecture ensures:
- ✅ Clean separation of concerns
- ✅ Reusable permission logic
- ✅ Scalable role management
- ✅ Security-first approach
- ✅ Great user experience
- ✅ Easy to maintain and extend
