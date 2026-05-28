import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiActivity,
  FiBarChart2,
  FiBell,
  FiCalendar,
  FiCommand,
  FiCompass,
  FiCpu,
  FiGrid,
  FiLayers,
  FiLogOut,
  FiSearch,
  FiShield,
  FiUser,
  FiUsers,
} from 'react-icons/fi';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar.jsx';
import EventCalendarDashboard from './EventCalendarDashboard.jsx';

const ADMIN_ROLE_ID = 3;
const eventOsPages = new Set(['Dashboard', 'Calendar', 'Discovery', 'Analytics']);

function getTokenInfo(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const payloadText = JSON.stringify(payload).toLowerCase();
    const roleText = String(payload.rolename || payload.roleName || payload.role || '').trim().toLowerCase();
    return {
      role: Number(payload.role),
      roleText,
      payloadText
    };
  } catch {
    return { role: 0, roleText: '', payloadText: '' };
  }
}

function getAvatarUrl(avatarName) {
  if (!avatarName) return "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack";
  if (avatarName.startsWith("http")) return avatarName;
  const seeds = {
    "avatar_1.png": "Jack",
    "avatar_2.png": "Milo",
    "avatar_3.png": "Bella",
    "avatar_4.png": "Oliver",
    "avatar_5.png": "Sofia"
  };
  const seed = seeds[avatarName] || avatarName;
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
}

const Home = ({ initialPage = 'Dashboard' }) => {
  const navigate = useNavigate();
  const [fullname, setFullname] = useState('');
  const [profileData, setProfileData] = useState({
    fullname: '',
    email: '',
    phone: '',
    role: 0,
    password: '',
    avatar: 'avatar_1.png',
    interests: []
  });
  
  // Profile edit states
  const [editMode, setEditMode] = useState(false);
  const [editFullname, setEditFullname] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAvatar, setEditAvatar] = useState('avatar_1.png');
  const [editInterests, setEditInterests] = useState([]);

  const [isProgress, setIsProgress] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [activePage, setActivePage] = useState(initialPage);

  // Menus allowed for current user (from DB via /uinfo).
  const [menuList, setMenuList] = useState([]);

  // Reference data (from DB).
  const [roles, setRoles] = useState([]); // [{ role, rolename }]
  const [menus, setMenus] = useState([]); // [{ mid, menu, icon }]
  const [users, setUsers] = useState([]);

  // Form state.
  const [newRoleName, setNewRoleName] = useState('');
  const [newMenuName, setNewMenuName] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [selectedMenuIds, setSelectedMenuIds] = useState([]);
  const [newUser, setNewUser] = useState({
    fullname: '',
    phone: '',
    email: '',
    password: '',
    role: ''
  });

  const availableInterests = ["Technology", "Sports", "Music", "Education", "Business"];
  const avatarOptions = [
    { key: "avatar_1.png", name: "Jack" },
    { key: "avatar_2.png", name: "Milo" },
    { key: "avatar_3.png", name: "Bella" },
    { key: "avatar_4.png", name: "Oliver" },
    { key: "avatar_5.png", name: "Sofia" }
  ];

  const token = useMemo(() => localStorage.getItem('token') || '', []);
  const tokenInfo = useMemo(() => getTokenInfo(token), [token]);
  const currentRole = tokenInfo.role || Number(localStorage.getItem('role') || 0);
  const coreNavItems = useMemo(
    () => [
      { label: 'Dashboard', icon: FiGrid, hint: 'Command center' },
      { label: 'Calendar', icon: FiCalendar, hint: 'Schedule grid' },
      { label: 'Discovery', icon: FiCompass, hint: 'AI recommendations' },
      { label: 'Analytics', icon: FiBarChart2, hint: 'Live insight' },
      { label: 'My Profile', icon: FiUser, hint: 'Identity' },
      { label: 'Roles', icon: FiShield, hint: 'Access graph' },
      { label: 'User Manager', icon: FiUsers, hint: 'People ops' },
    ],
    []
  );

  function sameName(left, right) {
    return String(left || '').trim().toLowerCase() === String(right || '').trim().toLowerCase();
  }

  function iconForMenu(menuObj) {
    const iconFromDb = menuObj && typeof menuObj === 'object' ? menuObj.icon : '';
    if (iconFromDb && typeof iconFromDb === 'string') return iconFromDb;

    const name = menuObj && typeof menuObj === 'object' ? String(menuObj.menu || '') : String(menuObj || '');
    const key = name.trim().toLowerCase();
    if (key === 'my task') return 'mytask.png';
    if (key === 'task manager') return 'taskmanager.png';
    if (key === 'user manager') return 'usermanager.png';
    if (key === 'my profile') return 'myprofile.png';
    return 'dashboard.png';
  }

  function labelForMenu(menuObj) {
    if (menuObj && typeof menuObj === 'object') {
      return menuObj.menu != null ? String(menuObj.menu) : JSON.stringify(menuObj);
    }
    return String(menuObj);
  }

  const logout = useCallback(() => {
    localStorage.clear();
    window.location.replace('/');
  }, []);

  const loadUinfo = useCallback((res) => {
    setIsProgress(false);
    if (res.code !== 200) {
      setStatusMessage(res.message || 'Unable to load user info. Please login again.');
      if ((res.message || '').toLowerCase().includes('token')) logout();
      return;
    }
    setFullname(res.fullname || '');
    setMenuList(Array.isArray(res.menulist) ? res.menulist : []);
    
    const interestsList = Array.isArray(res.interests) ? res.interests : [];
    const avatarName = res.avatar || 'avatar_1.png';
    
    setProfileData({
      fullname: res.fullname || '',
      email: res.email || '',
      phone: res.phone || '',
      role: res.role || 0,
      password: res.password || '',
      avatar: avatarName,
      interests: interestsList
    });

    setEditFullname(res.fullname || '');
    setEditPhone(res.phone || '');
    setEditAvatar(avatarName);
    setEditInterests(interestsList);
  }, [logout]);

  const loadRoles = useCallback((res) => {
    if (res.code !== 200) {
      setStatusMessage(res.message || 'Unable to load roles.');
      return;
    }
    setRoles(Array.isArray(res.roles) ? res.roles : []);
  }, []);

  const loadMenus = useCallback((res) => {
    if (res.code !== 200) {
      setStatusMessage(res.message || 'Unable to load menus.');
      return;
    }
    setMenus(Array.isArray(res.menus) ? res.menus : []);
  }, []);

  const loadUsers = useCallback((res) => {
    setIsProgress(false);
    if (res.code !== 200) {
      setStatusMessage(res.message || 'Unable to load users.');
      return;
    }
    setUsers(Array.isArray(res.users) ? res.users : []);
  }, []);

  const refreshProfileInfo = useCallback(() => {
    if (token) {
      callApi('GET', apibaseurl + '/authservice/uinfo', null, null, loadUinfo, token);
    }
  }, [loadUinfo, token]);

  useEffect(() => {
    if (!token) {
      logout();
      return;
    }

    refreshProfileInfo();
    callApi('GET', apibaseurl + '/authservice/roles', null, null, loadRoles, token);
    callApi('GET', apibaseurl + '/authservice/menus', null, null, loadMenus, token);
  }, [token, logout, loadRoles, loadMenus, refreshProfileInfo]);

  function openPage(pageName) {
    // Calendar is a real route now.
    if (pageName === 'Calendar') {
      navigate('/calendar');
      return;
    }

    // If we are currently on /calendar and user navigates elsewhere,
    // move back to the main workspace route.
    if (window.location.pathname === '/calendar') {
      navigate('/home');
    }

    setActivePage(pageName);
    setStatusMessage('');
    setEditMode(false);

    if (pageName === 'User Manager' && token) {
      setIsProgress(true);
      callApi('GET', apibaseurl + '/authservice/users', null, null, loadUsers, token);
    }
  }

  function addRole() {
    const trimmed = newRoleName.trim();
    if (!trimmed) {
      setStatusMessage('Enter a role name.');
      return;
    }

    setIsProgress(true);
    setStatusMessage('');

    callApi(
      'POST',
      apibaseurl + '/authservice/roles',
      { rolename: trimmed },
      null,
      (res) => {
        setIsProgress(false);
        if (res.code !== 200) {
          setStatusMessage(res.message || 'Unable to save role.');
          return;
        }
        setNewRoleName('');
        setStatusMessage('Role saved.');
        callApi('GET', apibaseurl + '/authservice/roles', null, null, loadRoles, token);
      },
      token
    );
  }

  function addUser() {
    const userToSave = {
      fullname: newUser.fullname.trim(),
      phone: newUser.phone.trim(),
      email: newUser.email.trim(),
      password: newUser.password,
      retypepassword: newUser.password,
      role: Number(newUser.role)
    };

    if (!userToSave.fullname || !/^[0-9]{10}$/.test(userToSave.phone) || !/\S+@\S+\.\S+/.test(userToSave.email) || !userToSave.password || !userToSave.role) {
      setStatusMessage('Enter valid user details before saving.');
      return;
    }

    setIsProgress(true);
    setStatusMessage('');

    callApi(
      'POST',
      apibaseurl + '/authservice/signup',
      userToSave,
      null,
      (res) => {
        if (res.code !== 200) {
          setIsProgress(false);
          setStatusMessage(res.message || 'Unable to add user.');
          return;
        }
        setNewUser({ fullname: '', phone: '', email: '', password: '', role: '' });
        setStatusMessage('User added successfully.');
        callApi('GET', apibaseurl + '/authservice/users', null, null, loadUsers, token);
      },
      token
    );
  }

  function deleteUser(userId) {
    if (!window.confirm('Delete this user?')) return;

    setIsProgress(true);
    setStatusMessage('');

    callApi(
      'DELETE',
      apibaseurl + '/authservice/users/' + userId,
      null,
      null,
      (res) => {
        if (res.code !== 200) {
          setIsProgress(false);
          setStatusMessage(res.message || 'Unable to delete user.');
          return;
        }
        setStatusMessage('User deleted.');
        callApi('GET', apibaseurl + '/authservice/users', null, null, loadUsers, token);
      },
      token
    );
  }

  function deleteRole(roleId) {
    if (!window.confirm('Delete this role?')) return;

    setIsProgress(true);
    setStatusMessage('');

    callApi(
      'DELETE',
      apibaseurl + '/authservice/roles/' + roleId,
      null,
      null,
      (res) => {
        setIsProgress(false);
        if (res.code !== 200) {
          setStatusMessage(res.message || 'Unable to delete role.');
          return;
        }
        setStatusMessage('Role deleted.');
        if (String(selectedRoleId) === String(roleId)) {
          setSelectedRoleId('');
          setSelectedMenuIds([]);
        }
        callApi('GET', apibaseurl + '/authservice/roles', null, null, loadRoles, token);
      },
      token
    );
  }

  function addMenu() {
    const trimmed = newMenuName.trim();
    if (!trimmed) {
      setStatusMessage('Enter a menu name.');
      return;
    }

    setIsProgress(true);
    setStatusMessage('');

    callApi(
      'POST',
      apibaseurl + '/authservice/menus',
      { menu: trimmed },
      null,
      (res) => {
        setIsProgress(false);
        if (res.code !== 200) {
          setStatusMessage(res.message || 'Unable to save menu.');
          return;
        }
        setNewMenuName('');
        setStatusMessage('Menu saved.');
        callApi('GET', apibaseurl + '/authservice/menus', null, null, loadMenus, token);
      },
      token
    );
  }

  function deleteMenu(menuId) {
    if (!window.confirm('Delete this menu?')) return;

    setIsProgress(true);
    setStatusMessage('');

    callApi(
      'DELETE',
      apibaseurl + '/authservice/menus/' + menuId,
      null,
      null,
      (res) => {
        setIsProgress(false);
        if (res.code !== 200) {
          setStatusMessage(res.message || 'Unable to delete menu.');
          return;
        }
        setStatusMessage('Menu deleted.');
        setSelectedMenuIds((prev) => prev.filter((id) => id !== menuId));
        callApi('GET', apibaseurl + '/authservice/menus', null, null, loadMenus, token);
      },
      token
    );
  }

  function toggleMenuId(mid) {
    setSelectedMenuIds((prev) => (prev.includes(mid) ? prev.filter((id) => id !== mid) : [...prev, mid]));
  }

  function mapMenus() {
    const roleId = Number(selectedRoleId);
    if (!roleId) {
      setStatusMessage('Select a role to map menus.');
      return;
    }
    if (selectedMenuIds.length === 0) {
      setStatusMessage('Choose at least one menu option.');
      return;
    }

    setIsProgress(true);
    setStatusMessage('');

    callApi(
      'POST',
      apibaseurl + '/authservice/rolesmapping',
      { role: roleId, mids: selectedMenuIds },
      null,
      (res) => {
        setIsProgress(false);
        if (res.code !== 200) {
          setStatusMessage(res.message || 'Unable to save role mapping.');
          return;
        }
        setStatusMessage('Role mapping saved.');
        setSelectedMenuIds([]);
      },
      token
    );
  }

  function roleLabelFor(user) {
    if (user.rolename) return user.rolename;
    const role = roles.find((r) => Number(r.role) === Number(user.role));
    return role ? role.rolename : user.role;
  }

  // Profile Edit flow helpers
  const handleEditInterestToggle = (interest) => {
    setEditInterests(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const saveProfileChanges = () => {
    if (!editFullname.trim()) {
      setStatusMessage("Name cannot be empty.");
      return;
    }
    if (!/^[0-9]{10}$/.test(editPhone.trim())) {
      setStatusMessage("Enter a valid 10-digit mobile number.");
      return;
    }

    setIsProgress(true);
    setStatusMessage('');

    const payload = {
      fullname: editFullname.trim(),
      phone: editPhone.trim(),
      avatar: editAvatar,
      interests: editInterests
    };

    callApi(
      'POST',
      apibaseurl + '/authservice/profile/update',
      payload,
      null,
      (res) => {
        setIsProgress(false);
        if (res.code === 200) {
          setEditMode(false);
          setStatusMessage("Profile updated successfully!");
          refreshProfileInfo();
        } else {
          setStatusMessage(res.message || "Failed to update profile.");
        }
      },
      token
    );
  };

  const visibleMenuList = (menuList || []).filter((m) => {
    const label = labelForMenu(m);
    if (sameName(label, 'Roles') || sameName(label, 'User Manager')) return false;
    if (coreNavItems.some((item) => sameName(item.label, label))) return false;
    return true;
  });

  return (
    <div className="home event-os-home">
      <div className="home-ambient" aria-hidden="true" />

      <header className="home-header">
        <div className="home-brand">
          <img src={imgurl + 'logo.png'} alt="Event Hub OS" />
          <div>
            <strong>Event Hub OS</strong>
            <span>AI-powered scheduling control center</span>
          </div>
        </div>

        <div className="home-command-search">
          <FiSearch />
          <input type="search" placeholder="Search events, people, rooms, shortcuts" aria-label="Search workspace" />
          <kbd>Ctrl K</kbd>
        </div>

        <div className="home-user">
          <button className="notification-btn" type="button" aria-label="Notifications">
            <FiBell />
            <span />
          </button>
          <button className="profile-trigger" type="button" onClick={() => openPage('My Profile')}>
            <img src={getAvatarUrl(profileData.avatar)} className="header-avatar" alt="User avatar" />
            <div>
              <span>Welcome back</span>
              <strong>{fullname || 'User'}</strong>
            </div>
          </button>
          <button className="logout-btn" type="button" onClick={logout} aria-label="Logout">
            <FiLogOut />
          </button>
        </div>
      </header>

      <div className="home-workspace">
        <aside className="home-sidebar">
          <div className="sidebar-orbital">
            <FiCpu />
          </div>
          <div className="sidebar-section">
            <h3>Workspace</h3>
            <ul>
              {coreNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.label} className={activePage === item.label ? 'active' : ''} onClick={() => openPage(item.label)}>
                    <span className="nav-icon">
                      <Icon />
                    </span>
                    <span className="nav-copy">
                      <strong>{item.label}</strong>
                      <small>{item.hint}</small>
                    </span>
                  </li>
                );
              })}

              {visibleMenuList.map((m, idx) => {
                const label = labelForMenu(m);
                return (
                  <li key={idx} className={activePage === label ? 'active' : ''} onClick={() => openPage(label)}>
                    <span className="nav-icon">
                      <FiLayers />
                    </span>
                    <span className="nav-copy">
                      <strong>{label}</strong>
                      <small>{iconForMenu(m).replace('.png', '')}</small>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="sidebar-live-card">
            <div>
              <FiActivity />
              <span>Realtime pulse</span>
            </div>
            <strong>0 active sessions</strong>
            <p>No live activity yet. Metrics update when events and registrations exist.</p>
          </div>
        </aside>

        <main className="home-main">
          {activePage === 'Roles' ? (
            <section className="dashboard-panels">
              <div className="panel-card">
                <div className="panel-header">
                  <h2>Roles</h2>
                  <span>Create or update role access.</span>
                </div>
                <div className="panel-body">
                  <div className="form-row">
                    <input value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} placeholder="Enter role name" />
                    <button onClick={addRole} disabled={isProgress}>
                      Add Role
                    </button>
                  </div>
                  <div className="item-list">
                    {roles.map((r) => (
                      <span key={r.role}>
                        {r.rolename}
                        <button className="delete-chip" onClick={() => deleteRole(r.role)} disabled={isProgress || Number(r.role) === 1 || Number(r.role) === ADMIN_ROLE_ID}>
                          Delete
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="panel-card">
                  <div className="panel-header">
                    <h2>Menu</h2>
                    <span>Create application menu items.</span>
                  </div>
                  <div className="panel-body">
                    <div className="form-row">
                      <input value={newMenuName} onChange={(e) => setNewMenuName(e.target.value)} placeholder="Enter menu title" />
                      <button onClick={addMenu} disabled={isProgress}>
                        Add
                      </button>
                    </div>
                    <div className="item-list">
                      {menus.map((m) => (
                        <span key={m.mid}>
                          {m.menu}
                          <button className="delete-chip" onClick={() => deleteMenu(m.mid)} disabled={isProgress}>
                            Delete
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              <div className="panel-card large">
                  <div className="panel-header">
                    <h2>Map Menu with Roles</h2>
                    <span>Assign menu items for a selected role.</span>
                  </div>
                  <div className="panel-body">
                    <div className="form-row select-row">
                      <select value={selectedRoleId} onChange={(e) => setSelectedRoleId(e.target.value)} disabled={isProgress}>
                        <option value="">Select Role</option>
                        {roles.map((r) => (
                          <option key={r.role} value={r.role}>
                            {r.rolename}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="checkbox-grid">
                      {menus.map((m) => (
                        <label key={m.mid} className="checkbox-item">
                          <input type="checkbox" checked={selectedMenuIds.includes(m.mid)} onChange={() => toggleMenuId(m.mid)} disabled={isProgress} />
                          <span>{m.menu}</span>
                        </label>
                      ))}
                    </div>
                    <div className="form-row">
                      <button className="primary" onClick={mapMenus} disabled={isProgress}>
                        Save Mapping
                      </button>
                    </div>
                    {statusMessage && <div className="status-message">{statusMessage}</div>}
                  </div>
                </div>
              {statusMessage && <div className="status-message">{statusMessage}</div>}
            </section>
          ) : activePage === 'User Manager' ? (
            <section className="panel-card users-panel">
              <div className="panel-header">
                <h2>User Manager</h2>
                <span>Add or delete registered users.</span>
              </div>
              <div className="panel-body">
                <div className="form-row">
                  <input value={newUser.fullname} onChange={(e) => setNewUser((prev) => ({ ...prev, fullname: e.target.value }))} placeholder="Full name" />
                  <input value={newUser.phone} onChange={(e) => setNewUser((prev) => ({ ...prev, phone: e.target.value }))} placeholder="10 digit phone" />
                  <input value={newUser.email} onChange={(e) => setNewUser((prev) => ({ ...prev, email: e.target.value }))} placeholder="Email" />
                </div>
                <div className="form-row">
                  <input type="password" value={newUser.password} onChange={(e) => setNewUser((prev) => ({ ...prev, password: e.target.value }))} placeholder="Password" />
                  <select value={newUser.role} onChange={(e) => setNewUser((prev) => ({ ...prev, role: e.target.value }))} disabled={isProgress}>
                    <option value="">Select Role</option>
                    <option value="1">Participant</option>
                    <option value="2">Event Organizer</option>
                    <option value="3">Admin</option>
                  </select>
                  <button onClick={addUser} disabled={isProgress}>
                    Add User
                  </button>
                </div>
              </div>
              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="empty-table">No users found.</td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user.id}>
                          <td>{user.id}</td>
                          <td>{user.fullname}</td>
                          <td>{user.email}</td>
                          <td>{user.phone}</td>
                          <td>{roleLabelFor(user)}</td>
                          <td>
                            <span className={Number(user.status) === 1 ? 'status-pill active' : 'status-pill'}>
                              {Number(user.status) === 1 ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            <button className="delete-chip" onClick={() => deleteUser(user.id)} disabled={isProgress}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {statusMessage && <div className="status-message">{statusMessage}</div>}
            </section>
          ) : eventOsPages.has(activePage) ? (
            <EventCalendarDashboard
              key={activePage}
              token={token}
              initialView={activePage === 'Discovery' ? 'discover' : activePage.toLowerCase()}
            />
          ) : activePage === 'My Profile' ? (
            <section className="panel-card profile-panel">
              <div className="panel-header">
                <h2>My Profile</h2>
                {!editMode ? (
                  <button className="profile-edit-btn" onClick={() => setEditMode(true)}>
                    <FiCommand /> Edit Profile
                  </button>
                ) : null}
              </div>
              
              <div className="panel-body profile-details">
                {statusMessage && <div className="status-message">{statusMessage}</div>}
                
                <div className="profile-row profile-avatar-row">
                  <span className="profile-label">Avatar:</span>
                  <div className="profile-value">
                    {!editMode ? (
                      <img src={getAvatarUrl(profileData.avatar)} className="profile-avatar-large" alt="Profile avatar" />
                    ) : (
                      <div className="avatar-selector">
                        {avatarOptions.map(opt => (
                          <img
                            key={opt.key}
                            src={getAvatarUrl(opt.key)}
                            className={`avatar-option ${editAvatar === opt.key ? 'selected' : ''}`}
                            onClick={() => setEditAvatar(opt.key)}
                            alt={opt.name}
                            title={opt.name}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="profile-row">
                  <span className="profile-label">Full Name:</span>
                  <span className="profile-value">
                    {!editMode ? (
                      profileData.fullname || 'Loading...'
                    ) : (
                      <input
                        type="text"
                        className="profile-input"
                        value={editFullname}
                        onChange={(e) => setEditFullname(e.target.value)}
                      />
                    )}
                  </span>
                </div>

                <div className="profile-row">
                  <span className="profile-label">Email / Username:</span>
                  <span className="profile-value profile-email">
                    {profileData.email || 'Loading...'} 
                    <span className="verified-badge">
                      Verified Account
                    </span>
                  </span>
                </div>

                <div className="profile-row">
                  <span className="profile-label">Phone Number:</span>
                  <span className="profile-value">
                    {!editMode ? (
                      profileData.phone || 'Loading...'
                    ) : (
                      <input
                        type="tel"
                        className="profile-input"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                      />
                    )}
                  </span>
                </div>

                <div className="profile-row">
                  <span className="profile-label">User Role:</span>
                  <span className="profile-value">
                    {profileData.role === 3 ? 'Admin' : profileData.role === 2 ? 'Event Organizer' : 'Participant'}
                  </span>
                </div>

                <div className="profile-row">
                  <span className="profile-label">Password Hash:</span>
                  <span className="profile-value password-text">
                    {profileData.password || 'Loading...'}
                  </span>
                </div>

                <div className="profile-row profile-interests-row">
                  <span className="profile-label">My Interests:</span>
                  <div className="profile-value">
                    {!editMode ? (
                      <div className="interests-container">
                        {profileData.interests.length === 0 ? (
                          <span className="profile-empty">No interests selected.</span>
                        ) : (
                          profileData.interests.map(interest => (
                            <span key={interest} className="interest-chip-static">
                              {interest}
                            </span>
                          ))
                        )}
                      </div>
                    ) : (
                      <div className="interests-container">
                        {availableInterests.map(interest => {
                          const isSelected = editInterests.includes(interest);
                          return (
                            <span
                              key={interest}
                              className={`interest-chip-edit ${isSelected ? 'selected' : ''}`}
                              onClick={() => handleEditInterestToggle(interest)}
                            >
                              {interest}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {editMode && (
                  <div className="profile-actions">
                    <button className="btn-save" onClick={saveProfileChanges} disabled={isProgress}>
                      Save Changes
                    </button>
                    <button className="btn-cancel" onClick={() => {
                      setEditMode(false);
                      setEditFullname(profileData.fullname);
                      setEditPhone(profileData.phone);
                      setEditAvatar(profileData.avatar);
                      setEditInterests(profileData.interests);
                      setStatusMessage('');
                    }}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </section>
          ) : (
            <section className="dashboard-welcome">
              <h1>Welcome to {activePage}</h1>
            </section>
          )}
        </main>
      </div>

      <div className="home-footer">Event Hub OS / live scheduling intelligence</div>
      <ProgressBar isProgress={isProgress} />
    </div>
  );
};

export default Home;
