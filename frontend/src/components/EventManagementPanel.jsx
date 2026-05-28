import { useCallback, useState, useEffect } from 'react';
import { FiTrash2, FiCheckCircle, FiUser, FiMail } from 'react-icons/fi';
import eventService from '../services/eventService';
import './EventManagementPanel.css';

const EventManagementPanel = ({ eventId, onClose }) => {
  const [attendees, setAttendees] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEventData = useCallback(async () => {
    try {
      setLoading(true);
      const [attendeesRes, statsRes] = await Promise.all([
        eventService.getAttendees(eventId),
        eventService.getEventStatistics(eventId),
      ]);

      if (attendeesRes.data.code === 200) {
        setAttendees(attendeesRes.data.attendees);
      }
      if (statsRes.data.code === 200) {
        setStatistics(statsRes.data);
      }
    } catch {
      setError('Failed to load event data');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadEventData();
  }, [loadEventData]);

  const handleRemoveAttendee = async (userId) => {
    if (window.confirm('Are you sure you want to remove this attendee?')) {
      try {
        const response = await eventService.removeAttendee(eventId, userId);
        if (response.data.code === 200) {
          setAttendees((prev) => prev.filter((a) => a.user.id !== userId));
          loadEventData();
        }
      } catch {
        setError('Failed to remove attendee');
      }
    }
  };

  const handleCheckIn = async (userId) => {
    try {
      const response = await eventService.checkInAttendee(eventId, userId);
      if (response.data.code === 200) {
        loadEventData();
      }
    } catch {
      setError('Failed to check in attendee');
    }
  };

  const getAttendanceStatusColor = (status) => {
    const colors = {
      'REGISTERED': '#2196f3',
      'ATTENDED': '#4caf50',
      'CANCELLED': '#f44336',
      'NO_SHOW': '#ff9800',
    };
    return colors[status] || '#999';
  };

  if (loading) {
    return <div className="management-loading">Loading...</div>;
  }

  return (
    <div className="management-panel">
      <div className="panel-header">
        <h2>Event Management</h2>
        <button className="close-btn" onClick={onClose}>x</button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="statistics-section">
        <h3>Event Statistics</h3>
        {statistics && (
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">Total Registered</span>
              <span className="stat-value">{statistics.totalRegistered}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Attended</span>
              <span className="stat-value">{statistics.attended}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Capacity</span>
              <span className="stat-value">{statistics.maxCapacity}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Fill Rate</span>
              <span className="stat-value">{statistics.percentageFilled}%</span>
            </div>
          </div>
        )}
      </div>

      <div className="attendees-section">
        <h3>Attendees ({attendees.length})</h3>

        {attendees.length === 0 ? (
          <p className="no-attendees">No attendees registered yet</p>
        ) : (
          <div className="attendees-list">
            {attendees.map((attendee) => (
              <div key={attendee.id} className="attendee-item">
                <div className="attendee-info">
                  <div className="attendee-avatar">
                    {attendee.user.fullname.charAt(0)}
                  </div>
                  <div className="attendee-details">
                    <p className="attendee-name">
                      <FiUser size={14} /> {attendee.user.fullname}
                    </p>
                    <p className="attendee-email">
                      <FiMail size={14} /> {attendee.user.email}
                    </p>
                  </div>
                </div>

                <div className="attendee-status">
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getAttendanceStatusColor(attendee.attendanceStatus) }}
                  >
                    {attendee.attendanceStatus}
                  </span>
                </div>

                <div className="attendee-actions">
                  {attendee.attendanceStatus === 'REGISTERED' && (
                    <button
                      className="action-btn checkin-btn"
                      onClick={() => handleCheckIn(attendee.user.id)}
                      title="Check In"
                    >
                      <FiCheckCircle size={18} />
                    </button>
                  )}
                  <button
                    className="action-btn remove-btn"
                    onClick={() => handleRemoveAttendee(attendee.user.id)}
                    title="Remove"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventManagementPanel;
