/**
 * Dashboard Page Component
 * Shows personalized dashboard based on user role
 */

import React from 'react';
import {
  BarChart3,
  Users,
  Calendar,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { usePermission } from '../hooks/usePermission';
import { RoleGuard } from './ProtectedRoute';

/**
 * Dashboard Component
 */
export const Dashboard = () => {
  const { getRole, isAdmin, isEventOrganizer, isParticipant } =
    usePermission();

  return (
    <div className="p-4 md:p-8 pt-20 md:pt-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          Dashboard
        </h1>
        <p className="text-gray-400">Welcome back! Here's your overview.</p>
      </div>

      {/* Role-Specific Greetings */}
      <RoleGuard
        roles="admin"
        fallback={null}
      >
        <AdminDashboard />
      </RoleGuard>

      <RoleGuard
        roles="event_organizer"
        fallback={null}
      >
        <EventOrganizerDashboard />
      </RoleGuard>

      <RoleGuard
        roles="participant"
        fallback={null}
      >
        <ParticipantDashboard />
      </RoleGuard>
    </div>
  );
};

/**
 * Admin Dashboard
 */
const AdminDashboard = () => {
  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Users size={24} />}
          label="Total Users"
          value="2,543"
          change="+12%"
          color="blue"
        />
        <StatCard
          icon={<Calendar size={24} />}
          label="Total Events"
          value="847"
          change="+23%"
          color="purple"
        />
        <StatCard
          icon={<BarChart3 size={24} />}
          label="Active Sessions"
          value="523"
          change="+8%"
          color="cyan"
        />
        <StatCard
          icon={<TrendingUp size={24} />}
          label="Growth Rate"
          value="34%"
          change="+4%"
          color="green"
        />
      </div>

      {/* Alert Box */}
      <div className="bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border border-yellow-700/50 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-yellow-400 font-semibold mb-1">
              System Maintenance Scheduled
            </h3>
            <p className="text-gray-300 text-sm">
              Scheduled maintenance window: Saturday, 2 AM - 4 AM UTC
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Event Organizer Dashboard
 */
const EventOrganizerDashboard = () => {
  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={<Calendar size={24} />}
          label="My Events"
          value="12"
          change="+2"
          color="purple"
        />
        <StatCard
          icon={<Users size={24} />}
          label="Total Participants"
          value="486"
          change="+45"
          color="blue"
        />
        <StatCard
          icon={<BarChart3 size={24} />}
          label="Event Analytics"
          value="8.2K"
          change="views"
          color="cyan"
        />
      </div>

      {/* Recent Events */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Recent Events</h2>
        <p className="text-gray-400">
          You can manage your events and view their analytics here.
        </p>
      </div>
    </div>
  );
};

/**
 * Participant Dashboard
 */
const ParticipantDashboard = () => {
  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard
          icon={<Calendar size={24} />}
          label="Upcoming Events"
          value="5"
          change="registered"
          color="purple"
        />
        <StatCard
          icon={<Users size={24} />}
          label="Friends Attending"
          value="23"
          change="from events"
          color="blue"
        />
      </div>

      {/* Browse Events */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-4">Discover Events</h2>
        <p className="text-gray-400">
          Browse and join events in the Discovery section.
        </p>
      </div>
    </div>
  );
};

/**
 * Stat Card Component
 */
const StatCard = ({ icon, label, value, change, color }) => {
  const colorClasses = {
    blue: 'from-blue-900/20 to-blue-800/10 border-blue-700/50 text-blue-400',
    purple:
      'from-purple-900/20 to-purple-800/10 border-purple-700/50 text-purple-400',
    cyan: 'from-cyan-900/20 to-cyan-800/10 border-cyan-700/50 text-cyan-400',
    green:
      'from-green-900/20 to-green-800/10 border-green-700/50 text-green-400',
  };

  const bgColor = colorClasses[color] || colorClasses.blue;

  return (
    <div
      className={`bg-gradient-to-br ${bgColor} border rounded-lg p-6 hover:shadow-lg hover:shadow-${color}-500/20 transition-all duration-200`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg bg-${color}-900/30`}>{icon}</div>
      </div>
      <h3 className="text-gray-400 text-sm font-medium mb-1">{label}</h3>
      <p className="text-2xl font-bold text-white mb-2">{value}</p>
      <p className="text-xs text-gray-500">{change}</p>
    </div>
  );
};

export default Dashboard;
