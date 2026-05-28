/**
 * PRACTICAL COMPONENT EXAMPLES
 * Real-world examples of how to use RBAC in React components
 */

import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePermission } from '../hooks/usePermission';
import {
  RoleGuard,
  PermissionGuard,
  ActionGuard,
} from '../components/ProtectedRoute';

// ============================================================================
// 1. USER PROFILE COMPONENT - Show different content based on role
// ============================================================================

export const UserProfile = () => {
  const { user } = useAuth();
  const { isAdmin, isEventOrganizer, isParticipant } = usePermission();

  return (
    <div className="p-8 max-w-2xl">
      {/* Common profile info for all users */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <img
          src={user?.avatar}
          alt={user?.name}
          className="w-24 h-24 rounded-full mb-4"
        />
        <h1 className="text-2xl font-bold text-white mb-2">{user?.name}</h1>
        <p className="text-gray-400 mb-4">{user?.email}</p>
        <span className="inline-block px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold capitalize">
          {user?.role?.replace(/_/g, ' ')}
        </span>
      </div>

      {/* Admin-specific profile section */}
      <RoleGuard roles="admin">
        <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-red-400 mb-4">Admin Panel</h2>
          <div className="space-y-3 text-gray-300">
            <p>
              <span className="font-semibold">Department:</span> System
              Administration
            </p>
            <p>
              <span className="font-semibold">Permissions:</span> Full system
              access
            </p>
            <p>
              <span className="font-semibold">User Count:</span> 2,543
            </p>
          </div>
        </div>
      </RoleGuard>

      {/* Event Organizer-specific section */}
      <RoleGuard roles="event_organizer">
        <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-blue-400 mb-4">
            Organizer Dashboard
          </h2>
          <div className="space-y-3 text-gray-300">
            <p>
              <span className="font-semibold">Events Created:</span> 12
            </p>
            <p>
              <span className="font-semibold">Total Attendees:</span> 487
            </p>
            <p>
              <span className="font-semibold">Avg Rating:</span> 4.8/5
            </p>
          </div>
        </div>
      </RoleGuard>

      {/* Participant-specific section */}
      <RoleGuard roles="participant">
        <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-green-400 mb-4">
            Your Activity
          </h2>
          <div className="space-y-3 text-gray-300">
            <p>
              <span className="font-semibold">Events Joined:</span> 8
            </p>
            <p>
              <span className="font-semibold">Bookmarks:</span> 23
            </p>
            <p>
              <span className="font-semibold">Friends:</span> 45
            </p>
          </div>
        </div>
      </RoleGuard>
    </div>
  );
};

// ============================================================================
// 2. EVENT CARD COMPONENT - Edit/Delete buttons based on ownership & role
// ============================================================================

export const EventCard = ({ event }) => {
  const { user } = useAuth();
  const { canPerform, isAdmin } = usePermission();
  const [showMenu, setShowMenu] = useState(false);

  const isOwner = event.organizerId === user?.id;
  const canEdit = isAdmin() || isOwner;
  const canDelete = isAdmin() || isOwner;

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
      {/* Event header with image */}
      <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600 relative">
        {isOwner && (
          <span className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
            Your Event
          </span>
        )}
      </div>

      {/* Event content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {event.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-400">
            <p>
              <span className="font-semibold text-white">
                {event.registeredCount}
              </span>{' '}
              attending
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            {/* Join/Leave button */}
            <PermissionGuard
              permission="discovery:join"
              fallback={null}
            >
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold">
                {/* Check if already joined */}
                Join Event
              </button>
            </PermissionGuard>

            {/* Edit button - only for owner or admin */}
            <ActionGuard
              action="edit"
              resourceType="event"
              resource={event}
              fallback={null}
            >
              <button className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-sm">
                Edit
              </button>
            </ActionGuard>

            {/* Delete button - only for owner or admin */}
            <ActionGuard
              action="delete"
              resourceType="event"
              resource={event}
              fallback={null}
            >
              <button className="px-4 py-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/40 transition-colors text-sm">
                Delete
              </button>
            </ActionGuard>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. TASK MANAGEMENT COMPONENT - Show different tasks based on role
// ============================================================================

export const TaskList = () => {
  const { user } = useAuth();
  const { canAccessModule, canPerform, isEventOrganizer, isAdmin } =
    usePermission();

  // Mock task data
  const allTasks = [
    {
      id: 'task_1',
      title: 'Prepare event materials',
      userId: 'user_002',
      status: 'in_progress',
      priority: 'high',
    },
    {
      id: 'task_2',
      title: 'Register for conference',
      userId: user?.id,
      status: 'completed',
      priority: 'medium',
    },
  ];

  // Filter tasks based on role
  const visibleTasks =
    isAdmin() || isEventOrganizer()
      ? allTasks // Admins and organizers see all tasks
      : allTasks.filter((task) => task.userId === user?.id); // Participants see only their own

  if (!canAccessModule('task_manager')) {
    return (
      <div className="p-8">
        <p className="text-gray-400">
          You don't have access to task management.
        </p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">Tasks</h1>

        {/* Create task button - only for organizers and admins */}
        <RoleGuard roles={['admin', 'event_organizer']}>
          <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold">
            + Create Task
          </button>
        </RoleGuard>
      </div>

      {/* Task list */}
      <div className="space-y-4">
        {visibleTasks.map((task) => (
          <div
            key={task.id}
            className="bg-gray-800 rounded-lg p-6 flex items-center justify-between"
          >
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-1">
                {task.title}
              </h3>
              <div className="flex gap-4 text-sm text-gray-400">
                <span className="capitalize">
                  {task.status.replace(/_/g, ' ')}
                </span>
                <span className="capitalize text-yellow-400">
                  {task.priority}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              {canPerform('edit', 'task', task) && (
                <button className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 text-sm">
                  Edit
                </button>
              )}
              {canPerform('delete', 'task', task) && (
                <button className="px-4 py-2 bg-red-600/20 text-red-400 rounded-lg hover:bg-red-600/40 text-sm">
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {visibleTasks.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400">No tasks yet.</p>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 4. ANALYTICS DASHBOARD - Different views based on role
// ============================================================================

export const AnalyticsDashboard = () => {
  const { canAccessModule, isAdmin, isEventOrganizer } = usePermission();

  if (!canAccessModule('analytics')) {
    return (
      <div className="p-8">
        <p className="text-gray-400">
          You don't have access to analytics.
        </p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-8">Analytics</h1>

      {/* Admin sees system-wide analytics */}
      <RoleGuard roles="admin" fallback={null}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <AnalyticsCard
            title="Total Events"
            value="1,247"
            change="+12%"
            color="blue"
          />
          <AnalyticsCard
            title="Total Users"
            value="5,430"
            change="+8%"
            color="purple"
          />
          <AnalyticsCard
            title="Total Registrations"
            value="23,580"
            change="+15%"
            color="green"
          />
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-white mb-4">
            System Overview
          </h2>
          <p className="text-gray-400">
            Detailed system-wide analytics and reports
          </p>
        </div>
      </RoleGuard>

      {/* Event organizers see only their event analytics */}
      <RoleGuard roles="event_organizer" fallback={null}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <AnalyticsCard
            title="My Events"
            value="12"
            change="active"
            color="blue"
          />
          <AnalyticsCard
            title="Total Attendees"
            value="486"
            change="across events"
            color="purple"
          />
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-white mb-4">
            Your Event Analytics
          </h2>
          <p className="text-gray-400">
            Analytics for events you organized
          </p>
        </div>
      </RoleGuard>
    </div>
  );
};

const AnalyticsCard = ({ title, value, change, color }) => {
  const colorClass = {
    blue: 'from-blue-600 to-blue-700',
    purple: 'from-purple-600 to-purple-700',
    green: 'from-green-600 to-green-700',
  }[color];

  return (
    <div className={`bg-gradient-to-br ${colorClass} rounded-lg p-6 text-white`}>
      <p className="text-gray-200 text-sm font-medium mb-2">{title}</p>
      <p className="text-3xl font-bold mb-2">{value}</p>
      <p className="text-sm text-gray-200">{change}</p>
    </div>
  );
};

// ============================================================================
// 5. SETTINGS COMPONENT - Admin-only settings
// ============================================================================

export const Settings = () => {
  const { user } = useAuth();
  const { isAdmin } = usePermission();

  return (
    <div className="p-8 max-w-2xl">
      {/* User settings - available to all */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-2xl font-bold text-white mb-4">
          General Settings
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-gray-300 font-semibold mb-2">
              Email
            </label>
            <input
              type="email"
              value={user?.email}
              disabled
              className="w-full px-4 py-2 bg-gray-700 text-gray-400 rounded-lg border border-gray-600"
            />
          </div>
          <div>
            <label className="block text-gray-300 font-semibold mb-2">
              Theme
            </label>
            <select className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600">
              <option>Dark (Current)</option>
              <option>Light</option>
            </select>
          </div>
        </div>
      </div>

      {/* Admin-only system settings */}
      <RoleGuard roles="admin">
        <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-red-400 mb-4">
            System Settings (Admin)
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 font-semibold mb-2">
                Max Events per User
              </label>
              <input
                type="number"
                defaultValue="100"
                className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-semibold mb-2">
                Maintenance Mode
              </label>
              <button className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold">
                Enable Maintenance Mode
              </button>
            </div>
          </div>
        </div>
      </RoleGuard>
    </div>
  );
};

export default {
  UserProfile,
  EventCard,
  TaskList,
  AnalyticsDashboard,
  Settings,
};
