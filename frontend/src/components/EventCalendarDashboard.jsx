import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FiActivity,
  FiArrowUpRight,
  FiBarChart2,
  FiCalendar,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiCommand,
  FiCompass,
  FiCpu,
  FiFileText,
  FiFilter,
  FiGrid,
  FiMapPin,
  FiMessageCircle,
  FiPlus,
  FiSearch,
  FiSliders,
  FiStar,
  FiTarget,
  FiUploadCloud,
  FiUsers,
  FiX,
  FiZap,
} from 'react-icons/fi';
import { callApi, apibaseurl } from '../lib';
import './EventCalendarDashboard.css';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const moduleMap = {
  dashboard: 'dashboard',
  calendar: 'calendar',
  discovery: 'discover',
  discover: 'discover',
  analytics: 'analytics',
};

const filters = ['Technology', 'Business', 'Education', 'Sports', 'Music'];
const heatmapCells = Array.from({ length: 42 }, () => 0);
const zeroChartSeries = (length) => Array.from({ length }, () => 0);
const hours = ['08:00', '09:30', '11:00', '12:30', '14:00', '15:30', '17:00'];

function eventDate(event) {
  return new Date(event.datetime || event.startDateTime || event.date || Date.now());
}

function eventLocation(event) {
  return event.location || event.venue || 'Virtual Space';
}

function eventInterestList(event) {
  const raw = event.interests || event.category?.name || 'Technology';
  return String(raw)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function eventTone(event, index = 0) {
  return event.tone || ['blue', 'purple', 'cyan', 'pink', 'lime'][index % 5];
}

function sameDay(left, right) {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
}

const EventCalendarDashboard = ({ token, initialView = 'dashboard' }) => {
  const canManageEvents = true;

  const [events, setEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [interestFilter, setInterestFilter] = useState('');
  const [isProgress, setIsProgress] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeModule, setActiveModule] = useState(moduleMap[initialView] || 'dashboard');
  const [calendarMode, setCalendarMode] = useState('month');
  const [selectedDayDetails, setSelectedDayDetails] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creationStep, setCreationStep] = useState(1);
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    location: '',
    interests: '',
    description: '',
  });

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const loadData = useCallback(() => {
    if (!token) {
      setEvents([]);
      setMyRegistrations([]);
      return;
    }

    setIsProgress(true);
    setErrorMessage('');

    const eventsUrl = interestFilter.trim()
      ? `${apibaseurl}/authservice/events?interest=${encodeURIComponent(interestFilter.trim())}`
      : `${apibaseurl}/authservice/events`;

    callApi(
      'GET',
      eventsUrl,
      null,
      null,
      (res) => {
        if (res.code === 200) {
          setEvents(res.events || []);
        } else {
          setErrorMessage(res.message || 'Failed to load events.');
        }
        setIsProgress(false);
      },
      token
    );

    callApi(
      'GET',
      `${apibaseurl}/authservice/registrations/my`,
      null,
      null,
      (res) => {
        if (res.code === 200) {
          setMyRegistrations(res.registrations || []);
        }
      },
      token
    );
  }, [interestFilter, token]);

  useEffect(() => {
    const timer = window.setTimeout(loadData, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const displayEvents = useMemo(() => {
    if (!interestFilter.trim()) return events;
    const query = interestFilter.trim().toLowerCase();
    return events.filter((event) => {
      const haystack = `${event.title} ${eventLocation(event)} ${eventInterestList(event).join(' ')}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [events, interestFilter]);

  const displayRegistrations = myRegistrations;

  const metrics = useMemo(() => {
    const totalAttendees = displayEvents.reduce(
      (sum, event) => sum + Number(event.attendees || event.currentParticipants || 0),
      0
    );
    const totalCapacity = displayEvents.reduce(
      (sum, event) => sum + Number(event.capacity || event.maxParticipants || 0),
      0
    );
    const fillRate = totalCapacity ? Math.round((totalAttendees / totalCapacity) * 100) : 0;

    return [
      { label: 'Scheduled events', value: displayEvents.length, trend: '0%', icon: FiCalendar, tone: 'blue' },
      { label: 'Registrations', value: totalAttendees, trend: '0%', icon: FiUsers, tone: 'purple' },
      { label: 'Capacity fill', value: `${fillRate}%`, trend: '0%', icon: FiTarget, tone: 'lime' },
      { label: 'AI confidence', value: '0%', trend: '0%', icon: FiCpu, tone: 'cyan' },
    ];
  }, [displayEvents]);

  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    const prevMonthTotalDays = new Date(currentYear, currentMonth, 0).getDate();
    const days = [];

    for (let index = firstDayIndex - 1; index >= 0; index -= 1) {
      days.push({
        day: prevMonthTotalDays - index,
        month: currentMonth === 0 ? 11 : currentMonth - 1,
        year: currentMonth === 0 ? currentYear - 1 : currentYear,
        isPadding: true,
      });
    }

    for (let day = 1; day <= totalDays; day += 1) {
      days.push({ day, month: currentMonth, year: currentYear, isPadding: false });
    }

    while (days.length < 42) {
      const nextDay = days.length - firstDayIndex - totalDays + 1;
      days.push({
        day: nextDay,
        month: currentMonth === 11 ? 0 : currentMonth + 1,
        year: currentMonth === 11 ? currentYear + 1 : currentYear,
        isPadding: true,
      });
    }

    return days;
  }, [currentMonth, currentYear]);

  const getEventsForDate = (year, month, day) => {
    const target = new Date(year, month, day);
    return displayEvents.filter((event) => sameDay(eventDate(event), target));
  };

  const isToday = (year, month, day) => {
    const today = new Date();
    return sameDay(today, new Date(year, month, day));
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const isUserRegistered = (eventId) => displayRegistrations.some((reg) => String(reg.id) === String(eventId));

  const registerForEvent = (eventId) => {
    if (String(eventId).startsWith('seed-')) {
      setSuccessMessage('Registration preview added to your planning layer.');
      setSelectedEvent(null);
      return;
    }

    setIsProgress(true);
    setErrorMessage('');
    setSuccessMessage('');

    callApi(
      'POST',
      `${apibaseurl}/authservice/registrations`,
      { event_id: Number(eventId) },
      null,
      (res) => {
        setIsProgress(false);
        if (res.code === 200) {
          setSuccessMessage(res.message || 'Successfully registered.');
          loadData();
          setSelectedEvent(null);
          setSelectedDayDetails(null);
        } else {
          setErrorMessage(res.message || 'Registration failed.');
        }
      },
      token
    );
  };

  const cancelRegistration = (eventId) => {
    if (String(eventId).startsWith('seed-')) {
      setSuccessMessage('Preview registration removed.');
      setSelectedEvent(null);
      return;
    }

    setIsProgress(true);
    setErrorMessage('');
    setSuccessMessage('');

    callApi(
      'DELETE',
      `${apibaseurl}/authservice/registrations/${eventId}`,
      null,
      null,
      (res) => {
        setIsProgress(false);
        if (res.code === 200) {
          setSuccessMessage(res.message || 'Registration cancelled.');
          loadData();
          setSelectedEvent(null);
          setSelectedDayDetails(null);
        } else {
          setErrorMessage(res.message || 'Cancellation failed.');
        }
      },
      token
    );
  };

  const deleteEvent = (eventId) => {
    if (!window.confirm('Delete this event?')) return;

    if (String(eventId).startsWith('seed-')) {
      setEvents((prev) => prev.filter((event) => event.id !== eventId));
      setSelectedEvent(null);
      setSuccessMessage('Preview event removed.');
      return;
    }

    setIsProgress(true);
    setErrorMessage('');
    setSuccessMessage('');

    callApi(
      'DELETE',
      `${apibaseurl}/authservice/events/${eventId}`,
      null,
      null,
      (res) => {
        setIsProgress(false);
        if (res.code === 200) {
          setSuccessMessage('Event deleted successfully.');
          loadData();
          setSelectedEvent(null);
          setSelectedDayDetails(null);
        } else {
          setErrorMessage(res.message || 'Failed to delete event.');
        }
      },
      token
    );
  };

  const handleCreateEvent = (event) => {
    event.preventDefault();
    if (!newEvent.title || !newEvent.date || !newEvent.time || !newEvent.location) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    // Normalize time for ISO LocalDateTime (HTML time is usually HH:mm)
    const rawTime = String(newEvent.time || '').trim();
    const timePart = rawTime.length === 5 ? `${rawTime}:00` : rawTime || '09:00:00';
    const startLocal = new Date(`${newEvent.date}T${timePart}`);
    const endLocal = new Date(startLocal.getTime() + 2 * 60 * 60 * 1000);
    const fmtLocal = (d) => {
      const p = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    };
    const startDateTime = fmtLocal(startLocal);
    const endDateTime = fmtLocal(endLocal);

    const eventPayload = {
      title: newEvent.title.trim(),
      description: newEvent.description?.trim() || undefined,
      interests: newEvent.interests?.trim() || undefined,
      location: newEvent.location.trim(),
      datetime: startDateTime,
      startDateTime,
      endDateTime,
      maxParticipants: 100,
      status: 'UPCOMING',
      visibility: 'PUBLIC',
      eventType: 'OFFLINE',
    };

    if (!token) {
      setEvents((prev) => [
        {
          ...eventPayload,
          id: `local-${Date.now()}`,
          attendees: 0,
          capacity: 120,
          tone: 'cyan',
        },
        ...prev,
      ]);
      setNewEvent({ title: '', date: '', time: '', location: '', interests: '', description: '' });
      setShowCreateModal(false);
      setCreationStep(1);
      setSuccessMessage('Event created in preview mode.');
      return;
    }

    setIsProgress(true);
    setErrorMessage('');
    setSuccessMessage('');

    callApi(
      'POST',
      `${apibaseurl}/authservice/events`,
      eventPayload,
      null,
      (res) => {
        setIsProgress(false);
        if (res.code === 200 || res.code === 201) {
          setSuccessMessage(res.message || 'Event scheduled successfully.');
          setNewEvent({ title: '', date: '', time: '', location: '', interests: '', description: '' });
          setShowCreateModal(false);
          setCreationStep(1);
          loadData();
        } else {
          setErrorMessage(res.message || 'Failed to create event.');
        }
      },
      token
    );
  };

  const handleDropOnDay = (slot, event) => {
    event.preventDefault();
    const draggedId = event.dataTransfer.getData('text/plain');
    if (!draggedId) return;

    const nextDate = new Date(slot.year, slot.month, slot.day);
    const baseEvents = events;
    setEvents(
      baseEvents.map((item) => {
        if (String(item.id) !== draggedId) return item;
        const existing = eventDate(item);
        nextDate.setHours(existing.getHours(), existing.getMinutes(), 0, 0);
        return { ...item, datetime: nextDate.toISOString() };
      })
    );
    setSuccessMessage('Event repositioned in the AI planning layer.');
  };

  const openCreateModal = () => {
    setCreationStep(1);
    setShowCreateModal(true);
  };

  const renderModuleTabs = () => (
    <div className="eos-module-tabs" aria-label="Event OS views">
      {[
        { key: 'dashboard', label: 'Overview', icon: FiGrid },
        { key: 'calendar', label: 'Calendar', icon: FiCalendar },
        { key: 'discover', label: 'Discover', icon: FiCompass },
        { key: 'analytics', label: 'Analytics', icon: FiBarChart2 },
      ].map((item) => {
        const Icon = item.icon;
        return (
          <button key={item.key} type="button" className={activeModule === item.key ? 'active' : ''} onClick={() => setActiveModule(item.key)}>
            <Icon />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  const renderDashboard = () => (
    <section className="eos-module eos-dashboard-view">
      <div className="eos-hero-panel">
        <div>
          <span className="eos-kicker"><FiZap /> AI scheduling command center</span>
          <h1>Operate every event, slot, attendee, and signal from one live surface.</h1>
          <p>Smart recommendations detect conflicts, capacity pressure, and audience fit while your calendar stays calm and readable.</p>
        </div>
        <div className="eos-hero-actions">
          <button type="button" className="eos-primary-btn" onClick={openCreateModal}>
            <FiPlus /> Schedule Event
          </button>
          <button type="button" className="eos-ghost-btn" onClick={() => setActiveModule('calendar')}>
            <FiCalendar /> Open Calendar
          </button>
        </div>
      </div>

      <div className="eos-kpi-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article className={`eos-kpi-card tone-${metric.tone}`} key={metric.label}>
              <div>
                <Icon />
                <span>{metric.label}</span>
              </div>
              <strong>{metric.value}</strong>
              <small>{metric.trend}</small>
            </article>
          );
        })}
      </div>

      <div className="eos-dashboard-grid">
        <article className="eos-glass-panel eos-graph-panel">
          <div className="eos-panel-heading">
            <div>
              <span>Dynamic overview</span>
              <h2>Registration velocity</h2>
            </div>
            <FiActivity />
          </div>
          <div className="eos-line-graph" aria-label="Registration velocity graph">
            {zeroChartSeries(9).map((height, index) => (
              <span key={index} style={{ '--h': `${height}%`, '--delay': `${index * 80}ms` }} />
            ))}
          </div>
        </article>

        <article className="eos-glass-panel eos-suggestion-panel">
          <div className="eos-panel-heading">
            <div>
              <span>Smart recommendations</span>
              <h2>AI next best actions</h2>
            </div>
            <FiCpu />
          </div>
          {displayEvents.length === 0 ? (
            <p className="eos-empty-hint">No AI recommendations yet. Schedule events to generate insights.</p>
          ) : (
            displayEvents.slice(0, 3).map((event) => (
              <div className="eos-ai-row" key={event.id}>
                <FiCheck />
                <span>Review capacity for {event.title}.</span>
              </div>
            ))
          )}
        </article>

        <article className="eos-glass-panel eos-timeline-panel">
          <div className="eos-panel-heading">
            <div>
              <span>Recent events</span>
              <h2>Live timeline</h2>
            </div>
            <FiClock />
          </div>
          {displayEvents.slice(0, 4).map((event, index) => {
            const date = eventDate(event);
            return (
              <button className="eos-timeline-item" type="button" key={event.id} onClick={() => setSelectedEvent(event)}>
                <span className={`eos-timeline-dot tone-${eventTone(event, index)}`} />
                <div>
                  <strong>{event.title}</strong>
                  <small>{date.toLocaleDateString()} at {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                </div>
              </button>
            );
          })}
        </article>

        <article className="eos-glass-panel eos-quick-panel">
          <div className="eos-panel-heading">
            <div>
              <span>Quick action panel</span>
              <h2>Command shortcuts</h2>
            </div>
            <FiCommand />
          </div>
          <div className="eos-command-grid">
            <button type="button" onClick={openCreateModal}><FiPlus /> New event</button>
            <button type="button" onClick={() => setActiveModule('discover')}><FiCompass /> Find events</button>
            <button type="button" onClick={() => setActiveModule('analytics')}><FiBarChart2 /> View analytics</button>
            <button type="button"><FiSliders /> Tune AI</button>
          </div>
        </article>
      </div>
    </section>
  );

  const renderCalendar = () => (
    <section className="eos-module eos-calendar-view">
      <div className="eos-calendar-toolbar">
        <div className="eos-search-field">
          <FiSearch />
          <input
            type="search"
            placeholder="Search by title, category, room, interest"
            value={interestFilter}
            onChange={(event) => setInterestFilter(event.target.value)}
          />
        </div>

        <div className="eos-month-navigation">
          <button type="button" onClick={handlePrevMonth} aria-label="Previous month"><FiChevronLeft /></button>
          <strong>{months[currentMonth]} {currentYear}</strong>
          <button type="button" onClick={handleNextMonth} aria-label="Next month"><FiChevronRight /></button>
        </div>

        <div className="eos-segmented">
          {['day', 'week', 'month'].map((mode) => (
            <button key={mode} type="button" className={calendarMode === mode ? 'active' : ''} onClick={() => setCalendarMode(mode)}>
              {mode}
            </button>
          ))}
        </div>

        {canManageEvents && (
          <button type="button" className="eos-primary-btn compact" onClick={openCreateModal}>
            <FiPlus /> Quick Add
          </button>
        )}
      </div>

      <div className="eos-calendar-layout">
        <div className="eos-calendar-container">
          <div className="eos-week-header">
            {weekdays.map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>
          <div className={`eos-calendar-grid mode-${calendarMode}`}>
            <span className="eos-current-time" />
            {calendarDays.map((slot) => {
              const dayEvents = getEventsForDate(slot.year, slot.month, slot.day);
              const todayClass = isToday(slot.year, slot.month, slot.day) ? 'is-today' : '';
              const paddingClass = slot.isPadding ? 'is-padding' : '';
              return (
                <div
                  key={`${slot.year}-${slot.month}-${slot.day}`}
                  className={`eos-day-cell ${todayClass} ${paddingClass} ${dayEvents.length > 0 ? 'has-events' : ''}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => handleDropOnDay(slot, event)}
                  onClick={() => {
                    if (dayEvents.length > 0) {
                      setSelectedDayDetails({
                        dateStr: `${slot.day} ${months[slot.month]} ${slot.year}`,
                        events: dayEvents,
                      });
                    }
                  }}
                >
                  <span className="eos-day-number">{slot.day}</span>
                  <div className="eos-day-events">
                    {dayEvents.slice(0, calendarMode === 'day' ? 4 : 3).map((event, index) => (
                      <button
                        type="button"
                        draggable
                        key={event.id}
                        className={`eos-event-pill tone-${eventTone(event, index)}`}
                        onDragStart={(dragEvent) => dragEvent.dataTransfer.setData('text/plain', String(event.id))}
                        onClick={(clickEvent) => {
                          clickEvent.stopPropagation();
                          setSelectedEvent(event);
                        }}
                      >
                        <span>{event.title}</span>
                        <small>{eventDate(event).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                      </button>
                    ))}
                    {dayEvents.length > 3 && <small className="eos-event-more">+{dayEvents.length - 3} more</small>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="eos-calendar-side">
          <article className="eos-glass-panel">
            <div className="eos-panel-heading">
              <div>
                <span>Upcoming</span>
                <h2>Next events</h2>
              </div>
              <FiArrowUpRight />
            </div>
            <div className="eos-event-list">
              {displayEvents.slice(0, 5).map((event, index) => (
                <button className="eos-side-event" type="button" key={event.id} onClick={() => setSelectedEvent(event)}>
                  <span className={`eos-side-marker tone-${eventTone(event, index)}`} />
                  <div>
                    <strong>{event.title}</strong>
                    <small><FiMapPin /> {eventLocation(event)}</small>
                  </div>
                </button>
              ))}
            </div>
          </article>

          <article className="eos-glass-panel">
            <div className="eos-panel-heading">
              <div>
                <span>Registered</span>
                <h2>My calendar</h2>
              </div>
              <FiStar />
            </div>
            <div className="eos-event-list">
              {displayRegistrations.slice(0, 4).map((event, index) => (
                <button className="eos-side-event registered" type="button" key={event.id} onClick={() => setSelectedEvent(event)}>
                  <span className={`eos-side-marker tone-${eventTone(event, index + 2)}`} />
                  <div>
                    <strong>{event.title}</strong>
                    <small>{eventDate(event).toLocaleDateString()}</small>
                  </div>
                </button>
              ))}
            </div>
          </article>
        </aside>
      </div>
    </section>
  );

  const renderDiscover = () => (
    <section className="eos-module eos-discover-view">
      <div className="eos-discovery-header">
        <div>
          <span className="eos-kicker"><FiCompass /> AI event discovery</span>
          <h1>Recommended for your intent graph.</h1>
          <p>Search, filter, and preview events with personalized scoring and smart attendance signals.</p>
        </div>
        <div className="eos-search-field wide">
          <FiSearch />
          <input
            type="search"
            placeholder="Ask for events by skill, city, time, audience, or vibe"
            value={interestFilter}
            onChange={(event) => setInterestFilter(event.target.value)}
          />
        </div>
      </div>

      <div className="eos-discovery-layout">
        <aside className="eos-filter-panel eos-glass-panel">
          <div className="eos-panel-heading">
            <div>
              <span>Smart filters</span>
              <h2>Focus</h2>
            </div>
            <FiFilter />
          </div>
          {filters.map((filter) => (
            <button key={filter} type="button" className={interestFilter === filter ? 'active' : ''} onClick={() => setInterestFilter(interestFilter === filter ? '' : filter)}>
              <span>{filter}</span>
              <small>{interestFilter === filter ? displayEvents.length : 0} matches</small>
            </button>
          ))}
        </aside>

        <div className="eos-recommendations">
          <div className="eos-carousel">
            {displayEvents.slice(0, 3).map((event, index) => (
              <button className={`eos-trending-card tone-${eventTone(event, index)}`} type="button" key={event.id} onClick={() => setSelectedEvent(event)}>
                <span>Trending #{index + 1}</span>
                <strong>{event.title}</strong>
                <small>{eventLocation(event)}</small>
              </button>
            ))}
          </div>

          <div className="eos-card-grid">
            {displayEvents.map((event, index) => {
              const date = eventDate(event);
              return (
                <article className={`eos-discovery-card tone-${eventTone(event, index)}`} key={event.id}>
                  <div className="eos-discovery-score">
                    <FiCpu />
                    <span>0% match</span>
                  </div>
                  <h2>{event.title}</h2>
                  <p>{event.description || 'AI-enhanced event preview with schedule fit and audience affinity.'}</p>
                  <div className="eos-tag-row">
                    {eventInterestList(event).slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                  <div className="eos-discovery-meta">
                    <span><FiClock /> {date.toLocaleDateString()}</span>
                    <span><FiMapPin /> {eventLocation(event)}</span>
                  </div>
                  <button type="button" onClick={() => setSelectedEvent(event)}>
                    Preview event <FiArrowUpRight />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );

  const renderAnalytics = () => (
    <section className="eos-module eos-analytics-view">
      <div className="eos-analytics-top">
        <div>
          <span className="eos-kicker"><FiBarChart2 /> Live analytics</span>
          <h1>Attendance intelligence with neon clarity.</h1>
          <p>Monitor heat, registration counters, capacity risk, and audience movement across the event graph.</p>
        </div>
        <div className="eos-live-counter">
          <span>Live registrations</span>
          <strong>{metrics[1].value}</strong>
          <small>updating every cycle</small>
        </div>
      </div>

      <div className="eos-analytics-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article className={`eos-kpi-card tone-${metric.tone}`} key={metric.label}>
              <div>
                <Icon />
                <span>{metric.label}</span>
              </div>
              <strong>{metric.value}</strong>
              <small>{metric.trend}</small>
            </article>
          );
        })}
      </div>

      <div className="eos-analytics-panels">
        <article className="eos-glass-panel eos-wide-chart">
          <div className="eos-panel-heading">
            <div>
              <span>Attendance analytics</span>
              <h2>Projected arrival curve</h2>
            </div>
            <FiActivity />
          </div>
          <div className="eos-area-chart">
            {zeroChartSeries(12).map((point, index) => (
              <span key={index} style={{ '--point': `${point}%`, '--delay': `${index * 55}ms` }} />
            ))}
          </div>
        </article>

        <article className="eos-glass-panel eos-heatmap-panel">
          <div className="eos-panel-heading">
            <div>
              <span>Heatmap</span>
              <h2>Demand by slot</h2>
            </div>
            <FiTarget />
          </div>
          <div className="eos-heatmap">
            {heatmapCells.map((value, index) => (
              <span key={index} style={{ '--heat': value / 100 }} title={`${value}% demand`} />
            ))}
          </div>
        </article>

        <article className="eos-glass-panel eos-hour-panel">
          <div className="eos-panel-heading">
            <div>
              <span>Best windows</span>
              <h2>Time recommendations</h2>
            </div>
            <FiClock />
          </div>
          {hours.map((hour, index) => (
            <div className="eos-hour-row" key={hour}>
              <span>{hour}</span>
              <div><i style={{ width: '0%' }} /></div>
              <strong>0%</strong>
            </div>
          ))}
        </article>
      </div>
    </section>
  );

  return (
    <div className="event-os-shell">
      {errorMessage && (
        <div className="eos-toast error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setErrorMessage('')} aria-label="Dismiss error"><FiX /></button>
        </div>
      )}
      {successMessage && (
        <div className="eos-toast success" role="status">
          <span>{successMessage}</span>
          <button type="button" onClick={() => setSuccessMessage('')} aria-label="Dismiss success"><FiX /></button>
        </div>
      )}

      <div className="eos-topbar">
        <div>
          <span>Event operating system</span>
          <strong>{activeModule === 'discover' ? 'Discovery' : activeModule.charAt(0).toUpperCase() + activeModule.slice(1)}</strong>
        </div>
        {renderModuleTabs()}
      </div>

      {activeModule === 'dashboard' && renderDashboard()}
      {activeModule === 'calendar' && renderCalendar()}
      {activeModule === 'discover' && renderDiscover()}
      {activeModule === 'analytics' && renderAnalytics()}

      <button className="eos-floating-add" type="button" onClick={openCreateModal} aria-label="Create event">
        <FiPlus />
      </button>

      <aside className="eos-assistant-widget" aria-label="AI assistant">
        <div>
          <FiMessageCircle />
          <span>AI Copilot</span>
        </div>
        <p>
          {displayEvents.length === 0
            ? 'No overlap signals detected. Analytics activate when events are scheduled.'
            : 'Review audience overlap and capacity signals for your events.'}
        </p>
        <button type="button" onClick={() => setActiveModule('analytics')}>Review signal</button>
      </aside>

      {selectedDayDetails && (
        <div className="eos-modal-backdrop" onClick={() => setSelectedDayDetails(null)}>
          <div className="eos-modal compact" onClick={(event) => event.stopPropagation()}>
            <div className="eos-modal-header">
              <div>
                <span>Day stack</span>
                <h2>{selectedDayDetails.dateStr}</h2>
              </div>
              <button type="button" onClick={() => setSelectedDayDetails(null)} aria-label="Close"><FiX /></button>
            </div>
            <div className="eos-modal-body">
              {selectedDayDetails.events.map((event) => (
                <button
                  type="button"
                  className="eos-modal-event-row"
                  key={event.id}
                  onClick={() => {
                    setSelectedEvent(event);
                    setSelectedDayDetails(null);
                  }}
                >
                  <span>{event.title}</span>
                  <small>{eventLocation(event)}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div className="eos-modal-backdrop" onClick={() => setSelectedEvent(null)}>
          <div className="eos-modal" onClick={(event) => event.stopPropagation()}>
            <div className="eos-modal-header">
              <div>
                <span>Event preview</span>
                <h2>{selectedEvent.title}</h2>
              </div>
              <button type="button" onClick={() => setSelectedEvent(null)} aria-label="Close"><FiX /></button>
            </div>
            <div className="eos-modal-body">
              <div className="eos-detail-grid">
                <div>
                  <FiClock />
                  <span>{eventDate(selectedEvent).toLocaleString()}</span>
                </div>
                <div>
                  <FiMapPin />
                  <span>{eventLocation(selectedEvent)}</span>
                </div>
                <div>
                  <FiUsers />
                  <span>{selectedEvent.attendees || selectedEvent.currentParticipants || 0} attendees</span>
                </div>
              </div>
              <p className="eos-detail-copy">{selectedEvent.description || 'No description available.'}</p>
              <div className="eos-tag-row">
                {eventInterestList(selectedEvent).map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </div>
            <div className="eos-modal-actions">
              {isUserRegistered(selectedEvent.id) ? (
                <button type="button" className="eos-ghost-btn" onClick={() => cancelRegistration(selectedEvent.id)} disabled={isProgress}>
                  Cancel Registration
                </button>
              ) : (
                <button type="button" className="eos-primary-btn" onClick={() => registerForEvent(selectedEvent.id)} disabled={isProgress}>
                  Register
                </button>
              )}
              {canManageEvents && (
                <button type="button" className="eos-danger-btn" onClick={() => deleteEvent(selectedEvent.id)} disabled={isProgress}>
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="eos-modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <form className="eos-modal create" onSubmit={handleCreateEvent} onClick={(event) => event.stopPropagation()}>
            <div className="eos-modal-header">
              <div>
                <span>Multi-step creation</span>
                <h2>Schedule new event</h2>
              </div>
              <button type="button" onClick={() => setShowCreateModal(false)} aria-label="Close"><FiX /></button>
            </div>

            <div className="eos-stepper">
              {[1, 2, 3].map((step) => (
                <button key={step} type="button" className={creationStep === step ? 'active' : ''} onClick={() => setCreationStep(step)}>
                  <span>{step}</span>
                  <small>{step === 1 ? 'Basics' : step === 2 ? 'Time' : 'AI polish'}</small>
                </button>
              ))}
            </div>

            <div className="eos-modal-body">
              {creationStep === 1 && (
                <div className="eos-form-grid">
                  <label className="eos-input-field">
                    <span>Event title</span>
                    <input
                      type="text"
                      value={newEvent.title}
                      onChange={(event) => setNewEvent({ ...newEvent, title: event.target.value })}
                      placeholder="Database Design Sync"
                      required
                    />
                  </label>
                  <label className="eos-input-field">
                    <span>Location</span>
                    <input
                      type="text"
                      value={newEvent.location}
                      onChange={(event) => setNewEvent({ ...newEvent, location: event.target.value })}
                      placeholder="Lab 3, CSE Block"
                      required
                    />
                  </label>
                  <label className="eos-input-field full">
                    <span>Categories</span>
                    <input
                      type="text"
                      value={newEvent.interests}
                      onChange={(event) => setNewEvent({ ...newEvent, interests: event.target.value })}
                      placeholder="Technology, Education"
                    />
                  </label>
                </div>
              )}

              {creationStep === 2 && (
                <div className="eos-form-grid">
                  <label className="eos-input-field">
                    <span>Date</span>
                    <input
                      type="date"
                      value={newEvent.date}
                      onChange={(event) => setNewEvent({ ...newEvent, date: event.target.value })}
                      required
                    />
                  </label>
                  <label className="eos-input-field">
                    <span>Time</span>
                    <input
                      type="time"
                      value={newEvent.time}
                      onChange={(event) => setNewEvent({ ...newEvent, time: event.target.value })}
                      required
                    />
                  </label>
                  <div className="eos-ai-suggestions full">
                    <div><FiCpu /> AI suggestions</div>
                    <button type="button" onClick={() => setNewEvent((prev) => ({ ...prev, time: '10:30' }))}>Best fit: 10:30 AM</button>
                    <button type="button" onClick={() => setNewEvent((prev) => ({ ...prev, time: '14:00' }))}>High attendance: 2:00 PM</button>
                  </div>
                </div>
              )}

              {creationStep === 3 && (
                <div className="eos-form-grid">
                  <label className="eos-input-field full">
                    <span>Description</span>
                    <textarea
                      rows={4}
                      value={newEvent.description}
                      onChange={(event) => setNewEvent({ ...newEvent, description: event.target.value })}
                      placeholder="Write event goals, agenda, and prerequisites."
                    />
                  </label>
                  <div className="eos-upload-zone full">
                    <FiUploadCloud />
                    <strong>Drop agenda or banner assets</strong>
                    <span>Preview interaction only. Upload wiring can attach to your event media service.</span>
                  </div>
                </div>
              )}
            </div>

            <div className="eos-modal-actions">
              <button type="button" className="eos-ghost-btn" onClick={() => (creationStep === 1 ? setShowCreateModal(false) : setCreationStep((step) => step - 1))}>
                {creationStep === 1 ? 'Cancel' : 'Back'}
              </button>
              {creationStep < 3 ? (
                <button type="button" className="eos-primary-btn" onClick={() => setCreationStep((step) => step + 1)}>
                  Continue
                </button>
              ) : (
                <button type="submit" className="eos-primary-btn" disabled={isProgress}>
                  <FiFileText /> Schedule Event
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EventCalendarDashboard;
