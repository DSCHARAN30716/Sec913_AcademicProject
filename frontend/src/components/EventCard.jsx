import React from 'react';
import { format } from 'date-fns';
import { FiMapPin, FiClock, FiUsers, FiTag, FiEye } from 'react-icons/fi';
import './EventCard.css';

const EventCard = ({ event, onViewDetails, onJoin, onEdit, onDelete, isOrganizer = false }) => {
  const startDate = event.startDateTime ? new Date(event.startDateTime) : null;
  const formattedDate = startDate ? format(startDate, 'MMM dd, yyyy') : 'TBD';
  const formattedTime = startDate ? format(startDate, 'HH:mm a') : 'TBD';

  const getStatusColor = (status) => {
    const statusMap = {
      'UPCOMING': 'status-upcoming',
      'ONGOING': 'status-ongoing',
      'COMPLETED': 'status-completed',
      'CANCELLED': 'status-cancelled'
    };
    return statusMap[status] || 'status-upcoming';
  };

  const getEventTypeColor = (type) => {
    const typeMap = {
      'ONLINE': 'type-online',
      'OFFLINE': 'type-offline',
      'HYBRID': 'type-hybrid'
    };
    return typeMap[type] || 'type-offline';
  };

  const occupancyPercentage = event.maxParticipants
    ? (event.currentParticipants / event.maxParticipants) * 100
    : 0;

  return (
    <div className="event-card">
      {event.bannerImagePath && (
        <div className="event-banner">
          <img src={event.bannerImagePath} alt={event.title} />
          <div className={`event-status ${getStatusColor(event.status)}`}>
            {event.status}
          </div>
          <div className={`event-type ${getEventTypeColor(event.eventType)}`}>
            {event.eventType}
          </div>
        </div>
      )}

      <div className="event-content">
        <h3 className="event-title">{event.title}</h3>

        {event.category && (
          <div className="event-category">
            <FiTag size={14} />
            <span>{event.category.name}</span>
          </div>
        )}

        <div className="event-details">
          <div className="detail-item">
            <FiClock size={16} />
            <div>
              <p className="detail-label">Date & Time</p>
              <p className="detail-value">{formattedDate} at {formattedTime}</p>
            </div>
          </div>

          {event.venue && (
            <div className="detail-item">
              <FiMapPin size={16} />
              <div>
                <p className="detail-label">Venue</p>
                <p className="detail-value">{event.venue}</p>
              </div>
            </div>
          )}

          <div className="detail-item">
            <FiUsers size={16} />
            <div>
              <p className="detail-label">Participants</p>
              <p className="detail-value">
                {event.currentParticipants || 0} / {event.maxParticipants}
              </p>
            </div>
          </div>
        </div>

        {event.maxParticipants && (
          <div className="occupancy-bar">
            <div className="occupancy-fill" style={{ width: `${occupancyPercentage}%` }}></div>
          </div>
        )}

        {event.description && (
          <p className="event-description">
            {event.description.replace(/<[^>]*>/g, '').substring(0, 100)}...
          </p>
        )}

        <div className="event-footer">
          <div className="visibility-badge">
            <FiEye size={14} />
            <span>{event.visibility}</span>
          </div>

          <div className="action-buttons">
            <button onClick={() => onViewDetails(event)} className="btn btn-primary">
              View Details
            </button>
            {isOrganizer ? (
              <>
                <button onClick={() => onEdit(event)} className="btn btn-secondary">
                  Edit
                </button>
                <button onClick={() => onDelete(event.id)} className="btn btn-danger">
                  Delete
                </button>
              </>
            ) : (
              <button onClick={() => onJoin(event.id)} className="btn btn-success">
                Join Event
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
