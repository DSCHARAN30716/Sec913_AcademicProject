/**
 * Sidebar Component with Role-Based Access Control
 * Modern, responsive sidebar with dark theme
 */

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  LayoutDashboard,
  Calendar,
  Search,
  BarChart3,
  User,
  Shield,
  Users,
  CheckCircle2,
  ListTodo,
  LogOut,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePermission } from '../hooks/usePermission';
import { MODULE_CONFIG, MODULES } from '../constants/roles';

const iconMap = {
  LayoutDashboard,
  Calendar,
  Search,
  BarChart3,
  User,
  Shield,
  Users,
  CheckCircle2,
  ListTodo,
};

/**
 * Sidebar Component
 */
export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { canAccessModule } = usePermission();
  const [isOpen, setIsOpen] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Get all modules accessible to the current user
  const accessibleModules = Object.entries(MODULE_CONFIG).filter(
    ([moduleKey]) => canAccessModule(moduleKey)
  );

  const handleNavigate = (path) => {
    navigate(path);
    // Close sidebar on mobile after navigation
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Container */}
      <div
        className={`fixed top-0 left-0 h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-black border-r border-gray-700 transition-all duration-300 transform ${
          isOpen ? 'w-64' : '-translate-x-full'
        } md:translate-x-0 md:w-64 z-40 flex flex-col overflow-y-auto`}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-700 bg-gradient-to-r from-blue-900/20 to-purple-900/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <LayoutDashboard size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                EventHub
              </h1>
              <p className="text-xs text-gray-400">Event Manager</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {accessibleModules.map(([moduleKey, config]) => {
            const Icon = iconMap[config.icon];
            const isCurrentActive = isActive(config.path);

            return (
              <button
                key={moduleKey}
                onClick={() => handleNavigate(config.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isCurrentActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/50'
                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                }`}
              >
                <Icon
                  size={20}
                  className={`transition-transform duration-200 ${
                    isCurrentActive
                      ? 'text-blue-200'
                      : 'text-gray-400 group-hover:text-blue-400'
                  }`}
                />
                <span className="font-medium text-sm flex-1 text-left">
                  {config.label}
                </span>
                {isCurrentActive && (
                  <div className="w-2 h-2 bg-blue-200 rounded-full"></div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="px-4 my-4 border-t border-gray-700"></div>

        {/* User Profile Section */}
        <div className="px-4 py-4 border-t border-gray-700">
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 transition-colors group"
            >
              <img
                src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                alt={user?.name}
                className="w-10 h-10 rounded-lg"
              />
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-white truncate">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-gray-400 capitalize truncate">
                  {user?.role?.replace(/_/g, ' ')}
                </p>
              </div>
              <ChevronDown
                size={16}
                className={`text-gray-400 transition-transform duration-200 ${
                  showUserMenu ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden">
                <button
                  onClick={() => {
                    handleNavigate('/profile');
                    setShowUserMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-gray-700/50 hover:text-white transition-colors text-sm"
                >
                  <Settings size={16} />
                  Profile Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-900/20 transition-colors text-sm font-medium"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="px-4 py-3 border-t border-gray-700 bg-gray-900/50">
          <p className="text-xs text-gray-500 text-center">
            v1.0.0 | Role: <span className="text-blue-400 font-semibold capitalize">
              {user?.role?.replace(/_/g, ' ')}
            </span>
          </p>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-30"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </>
  );
};

export default Sidebar;
