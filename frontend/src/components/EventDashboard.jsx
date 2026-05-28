import { useCallback, useState, useEffect } from 'react';
import { FiPlus, FiSearch, FiFilter } from 'react-icons/fi';
import EventCard from './EventCard';
import EventCreationModal from './EventCreationModal';
import EventManagementPanel from './EventManagementPanel';
import eventService from '../services/eventService';
import './EventDashboard.css';

const EventDashboard = ({ currentRole }) => {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [view, setView] = useState('all'); // 'all', 'my-events', 'registered'

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [managingEventId, setManagingEventId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      let eventsPromise;

      if (view === 'my-events') {
        eventsPromise = eventService.getMyEvents();
      } else if (searchQuery.trim()) {
        eventsPromise = eventService.searchEvents(searchQuery);
      } else {
        const params = {};
        if (filterStatus) params.status = filterStatus;
        if (filterType) params.eventType = filterType;
        eventsPromise = eventService.getAllEvents(params);
      }

      const [eventsRes, categoriesRes] = await Promise.all([
        eventsPromise,
        eventService.getCategories(),
      ]);

      if (eventsRes.data.code === 200) {
        setEvents(eventsRes.data.events || []);
      }
      if (categoriesRes.data.code === 200) {
        setCategories(categoriesRes.data.categories || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterType, searchQuery, view]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateEvent = async () => {
    loadData();
    setEditingEvent(null);
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      const response = await eventService.deleteEvent(eventId);
      if (response.data.code === 200) {
        loadData();
      } else {
        setError(response.data.message || 'Failed to delete event');
      }
    } catch {
      setError('Failed to delete event');
    }
  };

  const handleJoinEvent = async (eventId) => {
    try {
      const response = await eventService.addAttendee(eventId, null);
      if (response.data.code === 200) {
        loadData();
      } else {
        setError(response.data.message || 'Failed to join event');
      }
    } catch {
      setError('Failed to join event');
    }
  };

  const handleViewDetails = (event) => {
    setSelectedEvent(event);
  };

  const handleCloseDetails = () => {
    setSelectedEvent(null);
  };

  const filteredEvents = events.filter((event) => {
    if (searchQuery && !event.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (filterStatus && event.status !== filterStatus) {
      return false;
    }
    if (filterType && event.eventType !== filterType) {
      return false;
    }
    return true;
  });

  const canManageEvents = currentRole === 2 || currentRole === 3;

  return (
    <div className="event-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Event Management</h1>
          <p>Create, discover, and manage events</p>
        </div>
        {canManageEvents && (
          <button
            className="btn-create-event"
            onClick={() => {
              setEditingEvent(null);
              setShowCreateModal(true);
            }}
          >
            <FiPlus /> Create Event
          </button>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="dashboard-controls">
        <div className="search-bar">
          <FiSearch />
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filters">
          <select
            value={view}
            onChange={(e) => setView(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Events</option>
            {canManageEvents && <option value="my-events">My Events</option>}
            <option value="registered">My Registrations</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="filter-select"
          >
            <option value="">All Types</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Offline</option>
            <option value="HYBRID">Hybrid</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading events...</div>
      ) : filteredEvents.length === 0 ? (
        <div className="no-events">
          <p>No events found</p>
          {canManageEvents && (
            <button
              className="btn-create"
              onClick={() => setShowCreateModal(true)}
            >
              Create Your First Event
            </button>
          )}
        </div>
      ) : (
        <div className="events-grid">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onViewDetails={handleViewDetails}
              onJoin={handleJoinEvent}
              onEdit={(event) => {
                setEditingEvent(event);
                setShowCreateModal(true);
              }}
              onDelete={handleDeleteEvent}
              isOrganizer={canManageEvents && event.organizerId === localStorage.getItem('userId')}
            />
          ))}
        </div>
      )}

      {/* Event Creation Modal */}
      <EventCreationModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setEditingEvent(null);
        }}
        onSuccess={handleCreateEvent}
        editingEvent={editingEvent}
        categories={categories}
      />

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={handleCloseDetails}>
          <div className="modal-content-large" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn-modal" onClick={handleCloseDetails}>x</button>

            <div className="event-details-header">
              {selectedEvent.bannerImagePath && (
                <img src={selectedEvent.bannerImagePath} alt={selectedEvent.title} className="details-banner" />
              )}
            </div>

            <div className="event-details-body">
              <h2>{selectedEvent.title}</h2>

              <div className="details-grid">
                <div className="detail">
                  <label>Date & Time</label>
                  <p>{new Date(selectedEvent.startDateTime).toLocaleString()}</p>
                </div>
                <div className="detail">
                  <label>Venue</label>
                  <p>{selectedEvent.venue || 'N/A'}</p>
                </div>
                <div className="detail">
                  <label>Type</label>
                  <p>{selectedEvent.eventType}</p>
                </div>
                <div className="detail">
                  <label>Capacity</label>
                  <p>{selectedEvent.currentParticipants || 0} / {selectedEvent.maxParticipants}</p>
                </div>
              </div>

              <div className="detail-full">
                <label>Description</label>
                <div
                  className="description-content"
                  dangerouslySetInnerHTML={{ __html: selectedEvent.description }}
                />
              </div>

              <div className="modal-footer-buttons">
                {canManageEvents && selectedEvent.organizerId === localStorage.getItem('userId') && (
                  <>
                    <button
                      className="btn btn-edit"
                      onClick={() => {
                        setEditingEvent(selectedEvent);
                        setShowCreateModal(true);
                        handleCloseDetails();
                      }}
                    >
                      Edit Event
                    </button>
                    <button
                      className="btn btn-manage"
                      onClick={() => setManagingEventId(selectedEvent.id)}
                    >
                      Manage Attendees
                    </button>
                  </>
                )}
                <button className="btn btn-close" onClick={handleCloseDetails}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Management Panel */}
      {managingEventId && (
        <div className="panel-wrapper">
          <EventManagementPanel
            eventId={managingEventId}
            onClose={() => setManagingEventId(null)}
          />
        </div>
      )}
    </div>
  );
};

export default EventDashboard;
