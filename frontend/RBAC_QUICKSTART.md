# EventHub RBAC System - Quick Start Guide

## 🚀 Quick Start (5 Minutes)

### 1. Install Dependencies
```bash
npm install lucide-react react-router-dom
```

### 2. Wrap Your App with AuthProvider
In `src/main.jsx`:
```javascript
import { AuthProvider } from './hooks/useAuth'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)
```

### 3. Add Routes with Protection
```javascript
import { ProtectedRoute } from './components/ProtectedRoute'

<Routes>
  <Route path="/login" element={<Login />} />
  <Route
    path="/calendar"
    element={<ProtectedRoute component={Calendar} path="/calendar" />}
  />
  <Route
    path="/analytics"
    element={<ProtectedRoute component={Analytics} path="/analytics" />}
  />
</Routes>
```

### 4. Use Permission Hooks in Components
```javascript
import { usePermission } from './hooks/usePermission'

function MyComponent() {
  const { canAccessModule } = usePermission()
  
  if (!canAccessModule('calendar')) {
    return <div>No access</div>
  }
  return <Calendar />
}
```

## 📁 File Structure

```
src/
├── components/
│   ├── Layout.jsx              ✅ Main layout wrapper
│   ├── ProtectedRoute.jsx      ✅ Guards & protection
│   ├── Sidebar.jsx             ✅ Role-aware navigation
│
├── constants/
│   └── roles.js                ✅ All role/permission definitions
│
├── hooks/
│   ├── useAuth.js              ✅ Authentication state
│   ├── usePermission.js        ✅ Permission checking
│
├── lib/
│   └── rbac.js                 ✅ RBAC utilities
│
├── pages/
│   ├── Login.jsx               ✅ Authentication page
│   ├── Dashboard.jsx           ✅ Role-specific dashboard
│
├── config/
│   └── sampleData.js           ✅ Example data structures
│
├── examples/
│   └── RBACComponentExamples.jsx ✅ Real-world examples
│
├── RBAC_IMPLEMENTATION_GUIDE.js ✅ Integration examples
├── RBAC_DOCUMENTATION.md       ✅ Full documentation
```

## 🎯 Core Components

### AuthProvider & useAuth
```javascript
import { AuthProvider, useAuth } from './hooks/useAuth'

function MyComponent() {
  const { user, logout, login, isAuthenticated } = useAuth()
  // user: { id, name, email, role, avatar, ... }
}
```

### usePermission Hook
```javascript
import { usePermission } from './hooks/usePermission'

function MyComponent() {
  const {
    canAccessModule('calendar'),      // Check module access
    hasPermission('user:create'),      // Check specific permission
    canPerform('edit', 'event', event),// Check action on resource
    getAccessibleModules(),            // Get all accessible modules
    isAdmin(),                         // Check if admin
    isEventOrganizer(),                // Check if event organizer
    isParticipant()                    // Check if participant
  } = usePermission()
}
```

### ProtectedRoute Component
```javascript
<ProtectedRoute
  component={Calendar}
  requiredModule="calendar"  // Or requiredRole="admin"
  path="/calendar"
/>
```

### Guard Components
```javascript
// Role-based
<RoleGuard roles="admin" fallback={<NotAdmin />}>
  <AdminPanel />
</RoleGuard>

// Permission-based
<PermissionGuard permission="user:edit">
  <EditButton />
</PermissionGuard>

// Action-based (with resource)
<ActionGuard action="edit" resourceType="event" resource={event}>
  <EditForm />
</ActionGuard>
```

## 📊 Roles & Access Matrix

| Module | Admin | Event Organizer | Participant |
|--------|-------|-----------------|-------------|
| Dashboard | ✅ | ✅ | ✅ |
| Calendar | ✅ | ✅ | ✅ (view only) |
| Discovery | ✅ | ✅ | ✅ |
| Analytics | ✅ | ✅ (own) | ❌ |
| My Profile | ✅ | ✅ | ✅ |
| Roles | ✅ | ❌ | ❌ |
| User Manager | ✅ | ❌ | ❌ |
| My Task | ✅ | ✅ | ✅ |
| Task Manager | ✅ | ✅ | ❌ |

## 🔒 Security Best Practices

1. **Always validate on backend** - Frontend checks are for UX only
2. **Check before each API call** - Use permissions in request guards
3. **Validate token expiry** - Refresh tokens periodically
4. **Log permission changes** - For auditing
5. **Use HTTPS** - Always in production
6. **Implement CSRF protection** - For sensitive operations
7. **Handle permission errors gracefully** - Show appropriate messages

## 💡 Common Patterns

### Check Module Access
```javascript
const { canAccessModule } = usePermission()
if (!canAccessModule('analytics')) return <NotAuthorized />
```

### Owner-Based Access
```javascript
const { canPerform } = usePermission()
const canEditEvent = canPerform('edit', 'event', event)
// Returns true if user is admin OR owns the event
```

### Show Different Content by Role
```javascript
<RoleGuard roles="admin" fallback={null}>
  <AdminPanel />
</RoleGuard>

<RoleGuard roles={['admin', 'event_organizer']}>
  <EventManagement />
</RoleGuard>
```

### Conditional Button Rendering
```javascript
{canPerform('create', 'event', null) && (
  <button onClick={createEvent}>Create Event</button>
)}
```

## 🧪 Testing Checklist

- [ ] Admin can access all modules
- [ ] Event Organizer can access 7 modules
- [ ] Participant can access 5 modules
- [ ] Can't access unauthorized routes
- [ ] Sidebar shows correct modules
- [ ] Protected buttons are hidden/shown correctly
- [ ] API requests include auth token
- [ ] Unauthorized access shows 403 page
- [ ] Logout clears auth state
- [ ] Login redirects to dashboard

## 📚 Sample Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin |
| Event Organizer | organizer@example.com | organizer |
| Participant | participant@example.com | participant |

(See Login.jsx for autofill buttons)

## 🔗 File References

| File | Purpose |
|------|---------|
| `roles.js` | Role & permission constants |
| `rbac.js` | RBAC utility functions |
| `useAuth.js` | Auth state management hook |
| `usePermission.js` | Permission checking hook |
| `ProtectedRoute.jsx` | Route & element guards |
| `Sidebar.jsx` | Role-aware navigation |
| `Layout.jsx` | Main layout wrapper |
| `sampleData.js` | Example data structures |
| `RBACComponentExamples.jsx` | Real-world examples |
| `RBAC_DOCUMENTATION.md` | Full documentation |
| `RBAC_IMPLEMENTATION_GUIDE.js` | Integration examples |

## 🚨 Troubleshooting

### Module not showing in sidebar
- Check `ROLE_PERMISSIONS` in `roles.js`
- Verify user role is set correctly
- Clear browser cache/localStorage

### Protected route shows Unauthorized
- Check authentication token exists
- Verify `isAuthorizedForRoute()` mapping
- Check route path in constants

### Permission guard not working
- Ensure `AuthProvider` wraps component
- Check permission name matches constants
- Verify user role includes permission

### User can see unauthorized content
- **This is a frontend limitation** - always validate on backend
- Never trust frontend permission checks for security

## 📈 Next Steps

1. **Connect to real API** - Update `useAuth.js` API calls
2. **Implement backend validation** - Validate permissions on API
3. **Add more roles** - Extend `ROLE_PERMISSIONS` mapping
4. **Implement audit logging** - Log permission changes
5. **Add role management UI** - Allow admins to create/edit roles
6. **Implement granular permissions** - Add more specific permissions

## 🎨 Customization

### Change sidebar colors
Edit `Sidebar.jsx` - update gradient classes

### Add new modules
1. Add to `MODULES` in `roles.js`
2. Add config to `MODULE_CONFIG`
3. Update `ROLE_PERMISSIONS`
4. Create page component
5. Add route

### Add new permission level
1. Add to `PERMISSIONS` in `roles.js`
2. Update `ROLE_DETAILED_PERMISSIONS`
3. Use in components with `PermissionGuard`

## 📞 Support

For questions or issues:
1. Check `RBAC_DOCUMENTATION.md` for detailed info
2. Review `RBACComponentExamples.jsx` for real-world usage
3. Look at `sampleData.js` for data structure examples

---

## Summary

✅ **Complete RBAC system ready to use**
- 3 roles (Admin, Event Organizer, Participant)
- 9 modules with granular access control
- Role-based sidebar
- Route protection
- Component guards
- Real-world examples
- Comprehensive documentation

**Time to integrate: ~30 minutes**
**Lines of production code: ~2000+**
